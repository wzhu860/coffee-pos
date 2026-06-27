$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$frontendDir = Join-Path $root "frontend"
$backendDir = Join-Path $root "backend"
$desktopDir = Join-Path $root "desktop"
$staticDir = Join-Path $backendDir "src\main\resources\static"
$desktopBackendDir = Join-Path $desktopDir "resources\backend"
$runtimeDir = Join-Path $desktopDir "runtime\jre"

function Resolve-Maven {
  if ($env:MAVEN_CMD) {
    return $env:MAVEN_CMD
  }

  $knownMaven = Join-Path $HOME ".m2\wrapper\dists\apache-maven-3.9.12-bin\5nmfsn99br87k5d4ajlekdq10k\apache-maven-3.9.12\bin\mvn.cmd"
  if (Test-Path $knownMaven) {
    return $knownMaven
  }

  return "mvn"
}

Push-Location $frontendDir
try {
  npm install
  npm run build
} finally {
  Pop-Location
}

if (Test-Path $staticDir) {
  Remove-Item -Recurse -Force $staticDir
}
New-Item -ItemType Directory -Force $staticDir | Out-Null
Copy-Item -Recurse -Force (Join-Path $frontendDir "dist\*") $staticDir

$maven = Resolve-Maven
Push-Location $backendDir
try {
  & $maven "-Dmaven.repo.local=$backendDir\.m2repo" "-DskipTests" package
} finally {
  Pop-Location
}

New-Item -ItemType Directory -Force $desktopBackendDir | Out-Null
Copy-Item -Force (Join-Path $backendDir "target\coffee-pos-0.0.1-SNAPSHOT.jar") (Join-Path $desktopBackendDir "coffee-pos-0.0.1-SNAPSHOT.jar")

if (-not (Test-Path $runtimeDir)) {
  $javaHome = $env:JAVA_HOME
  if (-not $javaHome) {
    $javaCommand = Get-Command java -ErrorAction Stop
    $javaBin = Split-Path -Parent $javaCommand.Source
    $javaHome = Split-Path -Parent $javaBin
  }

  $jlink = Join-Path $javaHome "bin\jlink.exe"
  if (-not (Test-Path $jlink)) {
    Write-Warning "jlink.exe was not found. Desktop app will require Java unless desktop/runtime/jre is created manually."
  } else {
    New-Item -ItemType Directory -Force (Split-Path -Parent $runtimeDir) | Out-Null
    & $jlink `
      --add-modules java.base,java.desktop,java.instrument,java.logging,java.management,java.naming,java.net.http,java.security.jgss,java.sql,jdk.crypto.ec,jdk.unsupported `
      --output $runtimeDir `
      --strip-debug `
      --no-header-files `
      --no-man-pages `
      --compress=2
  }
}

Write-Host "Desktop resources prepared."
Write-Host "Next:"
Write-Host "  cd desktop"
Write-Host "  npm install"
Write-Host "  npm run dist"
