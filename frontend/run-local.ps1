$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

$viteEntry = Join-Path $scriptDir "node_modules\vite\bin\vite.js"
if (-not (Test-Path $viteEntry)) {
  throw "Missing Vite. Run npm ci in $scriptDir first."
}

node $viteEntry --host 127.0.0.1
