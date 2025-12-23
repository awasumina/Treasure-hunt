# Copilot Instructions for Treasure Hunt App

## Project Overview

A TypeScript/Express web app for QR code-based treasure hunts with sequential riddles. Users scan QR codes at physical locations, solve 3 riddles per path, and receive a secret word to claim their treasure.

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌───────────────┐     ┌─────────────┐
│ QR Code URL │ ──▶ │ qrRoutes.ts │ ──▶ │ qrController  │ ──▶ │ riddleService│
│/qr/scan?id= │     └─────────────┘     └───────────────┘     └─────────────┘
└─────────────┘                                 │                     │
                                                ▼                     ▼
                                    ┌──────────────────┐    ┌───────────────┐
                                    │ express-session  │    │ riddles.json  │
                                    │ (game progress)  │    │ (riddle data) │
                                    └──────────────────┘    └───────────────┘
```

**Game flow:** 5 separate paths, each with 3 riddles → unique final secret word

```
qr1 (path1_step1) → path1_step2 → path1_step3 → PHOENIX
qr2 (path2_step1) → path2_step2 → path2_step3 → DRAGON
qr3 (path3_step1) → path3_step2 → path3_step3 → GRIFFIN
qr4 (path4_step1) → path4_step2 → path4_step3 → UNICORN
qr5 (path5_step1) → path5_step2 → path5_step3 → PEGASUS
```

## Commands

- `npm start` - Run dev server with ts-node (no build step needed)
- `npm run build` - Compile TypeScript to `dist/`
- `npm run generate-qr` - Generate QR code PNG files to `qr-codes/` directory

## Key Patterns

### Data Structure (`src/data/riddles.json`)
- **Riddle IDs:** Format `path{N}_step{M}` (e.g., `path1_step2`)
- **Riddle fields:** `id`, `riddle`, `word` (answer), `nextStep` (null = final)
- **finalAnswers:** Keyed by path name with `password`, `secretWord`, `message`

### Session Management
- Game state: `req.session.game: GameSession`
- Session includes: `currentStep` (riddle ID), `path`, `completedSteps[]`
- Path extracted from riddle ID: `path1_step1` → `path1`

### Controller Pattern
- Controllers render HTML directly via template literals (no view engine)
- Inline CSS in each response
- Static methods on controller classes

### Adding New Riddles
1. Add riddle to `riddles` array with `id`, `riddle`, `word`, `nextStep`
2. Update previous riddle's `nextStep` to point to new ID
3. For new paths: add to `initialQRs` and `finalAnswers`
4. Regenerate QR codes: `npm run generate-qr`

## Important Files

| File | Purpose |
|------|---------|
| `src/services/riddleService.ts` | Core game logic: answer validation, session init |
| `src/controllers/qrController.ts` | Request handlers with inline HTML templates |
| `src/data/riddles.json` | All riddle content (15 riddles, 5 paths, 5 finals) |
| `src/generateQRCodes.ts` | QR code generator (update `BASE_URL` for deployment) |

## Conventions

- **Answer comparison:** Case-insensitive (`answer.toUpperCase()`)
- **Route prefix:** All game routes under `/qr/*`
- **Riddle IDs:** Always `path{N}_step{M}` format
- **Type safety:** Extend `express-session` types in `src/types/index.ts`
