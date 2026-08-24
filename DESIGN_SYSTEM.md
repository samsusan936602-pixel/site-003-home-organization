# DESIGN_SYSTEM.md — Organize Home

## 1. Design Direction

> Tidy home organization & storage store with a tidy aesthetic.

## 2. Color Palette — Named Tokens

| Token | Hex | Usage |
|-------|-----|-------|
| `--paper` | #FAFAFA | Page background (warm white) |
| `--ink` | #1A1A1A | Body text / headlines |
| `--primary` | #212121 | Primary button / brand |
| `--accent` | #757575 | Accent / promotion / badge |
| `--lavender` | #F5F5F5 | Soft background sections |
| `--peach` | #EEEEEE | Warm background accents |
| `--chartreuse` | #E0E0E0 | Tertiary accent / highlights |
| `--surface` | #FFFFFF | Card background |
| `--surface-elevated` | #F5F5F5 | Elevated card background |
| `--border` | #EEEEEE | Borders / dividers |
| `--glow` | rgba(33,33,33,0.08) | Subtle hover glow |
| `--glow-strong` | rgba(33,33,33,0.18) | Active hover glow |

## 3. Typography — Variable Fonts

| Purpose | Font | Source | Axes |
|---------|------|--------|------|
| Display / Headings | Space Grotesk | Google Fonts | wght |
| Body / UI | Inter | Google Fonts | wght |

## 4. Effects

- **Glassmorphism**: `backdrop-filter: blur(16px)` on elevated cards
- **Scroll animations**: `IntersectionObserver` triggers `fadeInUp` / `scaleIn`
- **Hover glow**: `box-shadow: var(--glow)` on interactive elements
- **Variable fonts**: Optical size and weight axes for refined typography

## 5. Spacing & Radius

- Spacing density: standard
- `--radius-sm`: 6px
- `--radius-md`: 10px
- `--radius-lg`: 16px

## 6. Layout

- Homepage: grid-showcase
- Navigation: sidebar
- Product cards: minimal

## 7. Differentiation

This site auto-generated with unique design parameters:
- Category-specific palette: Pure White
- Font pairing: Space Grotesk + Inter
- Layout mode: grid-showcase
- Card style: minimal
- Mood: tidy
