# ENTRØPY

**A privacy-first password and passphrase generator with an interactive strength brief.**

ENTRØPY generates credentials entirely in the browser, estimates entropy and illustrative crack times, and keeps generated values out of long-term storage.

## Features

- **Cryptographically secure passwords** using `crypto.getRandomValues`
- **Memorable passphrases** from the bundled EFF large wordlist
- Adjustable password length from 8 to 64 characters
- Uppercase, lowercase, number, and symbol character sets
- Ambiguous-character exclusion
- Guaranteed inclusion of selected character sets
- Adjustable 3-10 word passphrases
- Configurable separators, capitalization, and random numeric suffixes
- Real-time entropy and strength estimates
- Local-only session history with a clear-vault control
- Dark and light themes
- Responsive interface with reduced-motion support

## Privacy and security

ENTRØPY has no accounts, analytics, API calls, or password storage. Passwords and passphrases are generated locally with the Web Crypto API. Clipboard actions are optional, and recent values remain only in the current tab's memory.

Entropy and crack-time values are estimates, not guarantees. Actual security depends on the target service, attack model, rate limiting, credential reuse, and other external factors.

## Tech stack

- React 19
- Vite 8
- Tailwind CSS 4
- GSAP and Lenis
- Lucide React
- Vitest
- Oxlint

## Getting started

### Requirements

- Node.js 20 or newer
- npm

### Install and run

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

### Production build

```bash
npm run build
npm run preview
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint |
| `npm test` | Run the Vitest suite |

## Project structure

```text
src/
  App.jsx                  Main interface and application state
  App.css                  Component and layout styles
  index.css                Global styles and theme tokens
  eff_large_wordlist.txt   EFF wordlist source
  utils/
    crackTime.js           Crack-time formatting
    entropy.js             Entropy calculations
    passwordGenerator.js   Password generation
    random.js              Rejection-sampled Web Crypto helpers
    wordlist.js            Passphrase generation
    passwordGenerator.test.js
```

## Development notes

- Generation helpers do not transmit or persist credential values.
- Character-set guarantees are calculated separately from unconstrained entropy estimates.
- The wordlist-based passphrase implementation uses the bundled EFF large wordlist.
- Browser support for the Web Crypto API is required.
