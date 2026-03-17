# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **shared calendar application** for a 15-person sales team. The app allows each member to manage and view each other's schedules. See [docs/requirement.md](docs/requirement.md) for the full requirements specification.

## Current State

The repository is in the **planning phase** — only documentation exists:

- [docs/manifest.md](docs/manifest.md) — one-line project brief
- [docs/requirement.md](docs/requirement.md) — full requirements definition (users, features, screens, phases)

No source code, build system, or tests have been created yet.

## Key Domain Concepts (from requirements)

- **3 user roles**: 一般ユーザー (sales rep), マネージャー (manager), システム管理者 (admin)
- **Calendar views**: マイカレンダー (personal), チーム日次ビュー (team daily), チーム週次ビュー (team weekly)
- **Event public settings**: 全員公開 / チームのみ / タイトルのみ公開 / 非公開
- **Phase 1 scope** (MVP): auth, personal calendar CRUD, team views, email reminders
- **Phase 2**: free-time search, leave approval workflow, reports/export

## Implementation Notes

- Target users: 15 members, accessible from outside the office (mobile browser must work)
- Data must be stored in a domestic (Japan) region
- No automatic integration with existing attendance systems — manual entry only
