# 2026 iH Team Building Host Stage — Specification

## Overview
A bilingual (English / Traditional Chinese) Christmas-themed Team Building Host Stage web application for a 120-minute event (10:00–12:00). Supports single-screen host mode and dual-screen stage projection (`?mode=stage`) synchronized via `BroadcastChannel` / `localStorage`.

## Core Features
1. **Event Schedule & Timer (10:00–12:00, 120 min)**:
   - 7 structured segments with live countdown, progress bar, and host controls (Play/Pause, Reset, Next/Prev segment).
2. **4 Card-Suit Teams**:
   - **Spades (黑桃)**, **Hearts (愛心)**, **Diamonds (菱形)**, **Clubs (梅花)**
   - Live scoreboards, point adjustments (+10, +50, -10, custom), and team roster/ranking.
3. **Midnight Pine & Gold Christmas Theme**:
   - Deep pine greens (`#071A14`, `#0D2B20`), festive gold (`#F5C542`), crimson accent (`#D9383A`), and Google Fonts (`Cinzel`, `Outfit`, `JetBrains Mono`, `Noto Sans TC`).
4. **Dual-Stopwatch Drone Race Bracket**:
   - Head-to-head dual-stopwatch timing for drone race heats, bracket progression, and winner recording.
5. **Gift Exchange**:
   - Interactive gift exchange draw/reveal module with festive animations.
6. **4-Preset Photoshoot Studio**:
   - Camera/photo booth with 4 Christmas/team presets and instant capture/preview.
7. **Web Audio SFX**:
   - Synthesized sound effects (countdown ticks, buzzer, fanfare, point chime) with mute toggle.
8. **Dual-Screen Sync (`?mode=stage`)**:
   - Clean audience-facing stage view synced in real time with the host console.
