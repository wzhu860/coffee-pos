$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$envFile = Join-Path $scriptDir ".env.local"
$jarFile = Join-Path $scriptDir "target\coffee-pos-0.0.1-SNAPSHOT.jar"

if (-not (Test-Path $envFile)) {
  throw "Missing $envFile"
}

Get-Content $envFile | ForEach-Object {
  $line = $_.Trim()
  if (-not $line -or $line.StartsWith("#")) {
    return
  }

  $name, $value = $line -split "=", 2
  if (-not $name -or $null -eq $value) {
    return
  }

  $value = $value.Trim().Trim('"').Trim("'")
  [Environment]::SetEnvironmentVariable($name.Trim(), $value, "Process")
}

if (-not (Test-Path $jarFile)) {
  throw "Missing $jarFile. Build the backend first, or copy the jar into target."
}

Set-Location $scriptDir
java -jar $jarFile
