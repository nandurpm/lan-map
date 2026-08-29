# Src

## Purpose

Contains the production implementation of LAN Map: command handling, domain rules, storage, reports, and local serving as applicable.

## Contents

- `adapters.mjs` — Collects supported platform observations for LAN Map and provides explicit safe fallbacks where collection is unavailable.
- `cli.mjs` — Implements LAN Map's command-line interface and coordinates validation, persistence, report generation, and local serving.
- `network.mjs` — Validates network observations and derives LAN Map's device, manufacturer, and topology summaries.
- `render.mjs` — Generates and serves LAN Map's demonstration report through a deployment-friendly HTTP host.
- `report.mjs` — Builds LAN Map's self-contained report artifacts and browser-side interactions from validated data.
- `store.mjs` — Loads, validates, and persists LAN Map records in local JSON or SQLite storage.

## Responsibilities

Production behavior belongs here. Generated reports, user data, and repository documentation should remain outside this folder.

## Important Notes

- This folder is part of **LAN Map** and should be kept consistent with the commands and architecture documented in the root README.
- Paths and file roles listed above reflect the current repository implementation.

