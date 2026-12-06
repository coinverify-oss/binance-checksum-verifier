<#
.SYNOPSIS
    Offline SHA-256 checksum verifier for desktop and mobile installer files.

.DESCRIPTION
    Computes the SHA-256 digest of a local installer file (APK, EXE, DMG, etc.)
    completely offline using built-in Windows PowerShell Get-FileHash, and
    optionally compares it against an expected SHA-256 hash.

.PARAMETER File
    Path to the local installer file to verify.

.PARAMETER Expected
    Optional expected 64-character hexadecimal SHA-256 checksum (case-insensitive).

.EXAMPLE
    .\verify-sha256.ps1 -File .\binance-setup.exe

.EXAMPLE
    .\verify-sha256.ps1 -File .\BNApp64.apk -Expected "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$File,

    [Parameter(Mandatory = $false, Position = 1)]
    [string]$Expected
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $File -PathType Leaf)) {
    Write-Host "[ERROR] File not found: $File" -ForegroundColor Red
    exit 2
}

$item = Get-Item -LiteralPath $File
$sizeMB = [math]::Round($item.Length / 1MB, 2)
$hashResult = Get-FileHash -LiteralPath $item.FullName -Algorithm SHA256
$actual = $hashResult.Hash.ToLowerInvariant()

Write-Host "File   : $($item.Name)"
Write-Host "Size   : $sizeMB MB ($($item.Length) bytes)"
Write-Host "SHA256 : $actual"

if (-not [string]::IsNullOrWhiteSpace($Expected)) {
    $normalizedExpected = ($Expected -replace '\s+', '').ToLowerInvariant()
    if ($normalizedExpected -notmatch '^[0-9a-f]{64}$') {
        Write-Host "[ERROR] Expected value is not a valid 64-char hex SHA-256 digest." -ForegroundColor Yellow
        exit 2
    }

    if ($actual -eq $normalizedExpected) {
        Write-Host "[PASS] Checksum matches expected SHA-256." -ForegroundColor Green
        exit 0
    } else {
        Write-Host "[FAIL] Checksum mismatch!" -ForegroundColor Red
        Write-Host "Expect : $normalizedExpected" -ForegroundColor Red
        Write-Host "Do NOT install this file until you verify its source." -ForegroundColor Red
        exit 1
    }
}

exit 0
