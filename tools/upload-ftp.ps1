# Uploads dist/ to InfinityFree htdocs over FTP with TLS (FTPS). The password is typed by the owner
# at the prompt and is never stored. Usage: powershell -File tools/upload-ftp.ps1 -User if0_XXXXXXXX
param([Parameter(Mandatory = $true)][string]$User, [string]$FtpHost = 'ftpupload.net')
$ErrorActionPreference = 'Continue'
Set-Location (Join-Path $PSScriptRoot '..')
node tools/build.mjs | Out-Null
node tests/check.mjs | Select-Object -Last 1

$secure = Read-Host "FTP password for $User (from the InfinityFree account page)" -AsSecureString
$plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
Write-Host "Password length: $($plain.Length) characters"
# Check the login once before uploading every file.
curl.exe -s -S --ssl-reqd --list-only --user "${User}:$plain" "ftp://$FtpHost/htdocs/" | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Login failed (curl $LASTEXITCODE). Check the password on the InfinityFree account page; a new account's FTP can take up to ~30 minutes to start working."
  exit 1
}
Write-Host "Login OK"
$root = (Resolve-Path dist).Path
$files = Get-ChildItem -Recurse -File -Force dist
$failed = 0
foreach ($f in $files) {
  $rel = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
  curl.exe -s -S --ssl-reqd --ftp-create-dirs --user "${User}:$plain" -T $f.FullName "ftp://$FtpHost/htdocs/$rel"
  if ($LASTEXITCODE -eq 0) { Write-Host "OK   $rel" } else { Write-Host "FAIL $rel (curl $LASTEXITCODE)"; $failed++ }
}
$plain = $null
Write-Host "`n$($files.Count - $failed)/$($files.Count) files uploaded"
