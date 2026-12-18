# Security Policy

Oxplayer is an offline-first, MIT-licensed music player. We take the security
and privacy of our users and contributors seriously. This document describes the
supported versions of the project and the reporting procedure for security
vulnerabilities.

## Supported Versions

The following versions of Oxplayer receive security updates:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |
| 0.0.x   | :x:                |

## Reporting Procedure

To report a security vulnerability, please email
[opensource@oxplayer.example.com](mailto:opensource@oxplayer.example.com) with:

1. A description of the vulnerability and its potential impact.
2. Steps to reproduce the issue, including the affected version and platform.
3. Any proof-of-concept code or logs, if available.

Please do **not** open a public issue for security vulnerabilities. We will
coordinate disclosure with you and credit reporters in the security advisory
unless you prefer to remain anonymous.

### Expected Timeline

- **24 hours:** Initial acknowledgment of the report.
- **1 week:** Triage and severity assessment.
- **2 weeks:** Preliminary fix turned over to engineering.
- **4 weeks:** Full patch release for critical vulnerabilities.
- **3 months:** Security advisory published.

## Scope

This policy covers all code in the Oxplayer repository, including:

- JavaScript/TypeScript source in `src/`
- Native code in `android/` and `ios/`
- Configuration files and dependencies

## Acknowledgments

Security researchers who responsibly disclose vulnerabilities will be
acknowledged in the project's security advisory (unless they request to remain
anonymous).

## Dependencies

Security issues in dependencies will be handled by:

1. Monitoring the npm security advisory database
2. Upgrading to patched versions
3. Filing issues with dependency maintainers when necessary

---

Last updated: 2026
