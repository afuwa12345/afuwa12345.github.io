C="$(powershell.exe -NoProfile -Command '(Join-Path (Get-AppxPackage -Name OpenAI.Codex | Sort-Object Version -Descending | Select-Object -First 1).InstallLocation "app\resources\codex.exe")' | tr -d '\r')"
"$C" exec --skip-git-repo-check --sandbox workspace-write - < "$1" 2>&1 | tail -8
