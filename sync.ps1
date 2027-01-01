# Deploy the Russian localization pack into the game folder.
# Usage:  powershell -File sync.ps1 [-GameDir "C:\path\to\DeathRoadToCanada"]
param(
    [string]$GameDir = "C:\Program Files (x86)\Steam\steamapps\common\DeathRoadToCanada"
)
$src = Join-Path $PSScriptRoot "mods\dr2c-mod-loader"
$dst = Join-Path $GameDir "mods\dr2c-mod-loader"
if (-not (Test-Path $GameDir)) { Write-Error "Game dir not found: $GameDir"; exit 1 }
robocopy $src $dst /MIR /XD dist node_modules /XF *.log /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -le 7) { Write-Host "Deployed -> $dst" } else { Write-Error "robocopy failed ($LASTEXITCODE)"; exit 1 }
