# Checker Gawi - Neura Vaults Hyperliquid OG Checker

## Overview

Simple web app for Neura Vaults where users enter their Twitter handle + EVM wallet address and get a shareable card showing how long they've been on Hyperliquid, with a tier ranking.

## Stack

- Vite + React + TypeScript
- React Router (2 pages)
- Tailwind CSS
- html2canvas (PNG generation)
- No backend - fully client-side

## Pages

### Landing (`/`)

- Dark background, Neura branding
- Centered form:
  - Input: Twitter handle (`@handle`)
  - Input: EVM wallet address (`0x...`)
  - Button: "Check"
- Neura logo top or background
- Minimalist

### Result (`/result/:address?handle=@user`)

- Same dark aesthetic
- Card centered on page
- 3 buttons below card: Save (download PNG), Copy (clipboard), Share on X (pre-filled tweet with link)
- Shareable URL - anyone can visit and see the card

## Card Layout

```
┌─────────────────────────────────────┐
│                                      │
│  ┌────┐  @handle                    │
│  │PFP │                              │
│  │    │  Active Days on Hyperliquid  │
│  └────┘  527                         │
│                                      │
│  ┌────┬────┬────┬────┐              │
│  │Noob│    │    │ OG │  <- tier bar  │
│  └────┴────┴────┴────┘              │
│                                      │
│         [Neura logo]                 │
│                                      │
└─────────────────────────────────────┘
```

- Top-left: round PFP
- Right of PFP: handle on top, "Active Days on Hyperliquid" with number below
- Below: tier bar with 4 segments, active tier highlighted
- Bottom center: Neura logo

## Visual Style

- Black/very dark background
- Cream/off-white text (matching Neura site)
- Silver/metallic accents
- Subtle smoke/gradient effects
- Clean sans-serif font (Inter)

## Tier Ranges

| Tier | Days |
|------|------|
| OG | 500+ |
| Good-Medium | 300-499 |
| Weak-Medium | 100-299 |
| Noob | 0-99 |

## Data Sources

- **Hyperliquid API**: `POST api.hyperliquid.xyz/info` - get earliest activity date from user's wallet
- **Twitter PFP**: `unavatar.io/x/{handle}` - free proxy, no API keys needed

## Card Generation

- Card rendered as HTML/CSS on the page
- html2canvas converts to PNG for Save/Copy/Share

## Share on X

Opens new window with pre-filled tweet containing link back to result page.
