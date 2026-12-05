# Builds release/01_Report.pdf (and 03_AI_Evidence.pdf if release/ai-log.md exists) with Edge headless.
# Usage: powershell -File tools/make-pdfs.ps1
$ErrorActionPreference = 'Continue'  # Edge writes harmless messages to stderr
Set-Location (Join-Path $PSScriptRoot '..')
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
New-Item -ItemType Directory -Force release | Out-Null
npm test 2>&1 | Select-Object -Skip 4 | Out-File -Encoding utf8 docs/test-output.txt

"# Submission package`n`n* 01_Report.pdf - this report`n* 02 - source repository (link in 04_Demo.txt): source, README.md, AGENTS.md, docs/uml/*.mmd, LICENSE`n* 03_AI_Evidence.pdf - exact prompts and complete responses, plus evaluation`n* 04_Demo.txt - public HTTPS URL, final commit, known limitations`n`nVibe-coding platform: **Claude Code** (Claude desktop app), model Claude Opus 5.5. No subscriptions, hosting or domains were bought." | Out-File -Encoding utf8 release/_intro.md
"# Diagrams (Mermaid, rendered from docs/uml/*.mmd)" | Out-File -Encoding utf8 release/_uml.md
"## Automated test run (npm test)" | Out-File -Encoding utf8 release/_testrun.md
"# Screenshots`n`nDesktop 1280 px and mobile 375 px, light theme." | Out-File -Encoding utf8 release/_shots.md

$shots = Get-ChildItem docs/screenshots/*.png | Sort-Object Name | ForEach-Object { "docs/screenshots/$($_.Name)" }
node tools/report.mjs release/01_Report.html "01 Report - Vibe-Coded Personal Website" `
  release/_intro.md docs/01_requirements.md docs/02_content_privacy.md docs/03_design.md `
  release/_uml.md docs/uml/sitemap.mmd docs/uml/use-case.mmd docs/uml/sequence-language-switch.mmd docs/uml/components.mmd `
  docs/06_testing.md release/_testrun.md docs/test-output.txt release/_shots.md @shots docs/07_ai_workflow.md docs/08_launch.md

$targets = @('01_Report')
if (Test-Path release/ai-log.md) {
  node tools/report.mjs release/03_AI_Evidence.html "03 AI Evidence - prompts, responses and evaluation" docs/07_ai_workflow.md release/ai-log.md release/review-log.md
  $targets += '03_AI_Evidence'
}
foreach ($t in $targets) {
  $html = (Resolve-Path "release/$t.html").Path
  & $edge --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=15000 "--user-data-dir=$env:TEMP\edge-pdf" "--print-to-pdf=$PWD\release\$t.pdf" "file:///$($html -replace '\\','/')" 2>$null | Out-Null
  Get-Item "release/$t.pdf" | Select-Object Name, Length
}
