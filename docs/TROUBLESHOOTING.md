# Installation & Security Troubleshooting Notes

Quick reference for common installer verification and platform security issues on Windows, macOS, and Android.

## 1. Checksum Mismatch (`[FAIL]`)

If `verify-sha256.ps1` or `verify-sha256.sh` reports a mismatch:

1. **Incomplete download**: Re-download the installer over a stable connection and verify file size first.
2. **Version drift**: Confirm the expected SHA-256 matches the exact version string you downloaded (check the latest package list at [bianapp.org/verify](https://bianapp.org/verify)).
3. **Tampered file**: Never install an APK, EXE, or DMG whose SHA-256 digest does not match the official release record.

## 2. macOS Apple Silicon ("App is damaged and can't be opened")

macOS Gatekeeper attaches the `com.apple.quarantine` extended attribute to files downloaded via browsers. After verifying the DMG SHA-256 checksum matches:

```bash
# Inspect extended attributes
xattr -l "/Applications/Binance.app"

# Only after SHA-256 verification passes, clear the quarantine attribute if needed
xattr -dr com.apple.quarantine "/Applications/Binance.app"
```

Full walkthrough with screenshots and Gatekeeper safety checks: [macOS M-Series "Damaged" Fix Guide](https://bianapp.org/guide/mac-m-chip-binance-damaged-fix).

## 3. Android APK Parse Error

Common causes when installing an APK on Android:

- Corrupted / truncated download (caught immediately by SHA-256 check).
- CPU architecture mismatch (`arm64-v8a` vs 32-bit device).
- Existing build signed with a different key.

Step-by-step diagnosis: [Android APK Parse Error Fix](https://bianapp.org/guide/binance-apk-parse-error-fix).

## 4. Account Hardening Checklist After Installation

Before depositing funds or enabling API keys:

1. Configure an offline TOTP authenticator (2FA) and back up the setup key securely — [2FA & Authenticator Setup Guide](https://bianapp.org/guide/binance-authenticator-2fa).
2. Enable Anti-Phishing Code, Passkey (FIDO2), and Withdrawal Address Whitelist — [Security Hardening Guide](https://bianapp.org/guide/binance-anti-phishing-passkey-whitelist).
3. If you lost access to your 2FA device, follow the recovery checklist — [2FA Lost & Reset Guide](https://bianapp.org/guide/binance-2fa-lost-reset-guide).
