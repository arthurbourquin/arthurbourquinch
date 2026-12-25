$ErrorActionPreference = "Stop"

Write-Host "=== Build visible JSON ==="
node build-visible-json.js w
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "=== Git add ==="
git add .
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "=== Git commit ==="
git commit -m "auto commit"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "=== Git push ==="
git push
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "=== Terminé ! ==="
