# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-02

### Added

- Enovos + Creos tariff device (total energy price and power price), configured from the user's bill.
- Delegated energy contract template "Enovos + Creos (power component)" for Luxembourg, with current price.
- Scene trigger `tariff_updated`, scene action `estimate_cost` and dashboard widget `tariff_status`.
- Manifest action `show_tariff`, `countries: ["LU"]`, manifest texts in en/fr/de/es, docs in 4 languages.

### Removed

- The template's demo devices, weather provider, demo triggers, actions and widget.

[Unreleased]: https://github.com/gboulvin/gladys-creos-enovos-luxembourg/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-creos-enovos-luxembourg/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-creos-enovos-luxembourg/releases/tag/v1.1.0
