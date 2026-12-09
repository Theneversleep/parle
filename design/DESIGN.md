---
name: "Parlé — Atelier d’anglais (V2)"
description: "Mobile-first, friendly voice-first design system with electric ultramarine accents, crisp white app surfaces, Bricolage Grotesque headings, and disciplined rounded modules."
---

## Overview

**Parlé — Atelier d’anglais** is a voice-first, mobile-first French web application for practicing spoken and written English with a live full-duplex AI coach. The V2 visual language pairs an electric ultramarine accent (`#3045F0`) and crisp white app modules (`#FFFFFF`) over a cool-tinted daylight canvas (`#F2F5FE`), anchored by deep charcoal ink (`#131A31`) and soft semantic pastel tiles (`#CBF7E5` mint, `#EEE8FF` lilac, `#E8EDFF` soft blue, `#FFF2CA` soft butter).

Expressive **Bricolage Grotesque** bold headings give warmth and friendly authority, while **Inter** keeps every French control, transcript metadata, and English dialogue clear and scannable.

## Colors

The palette balances high-energy electric ultramarine (`#3045F0`) for primary voice and coaching actions with calm, legible surfaces (`#FFFFFF` on `#F2F5FE`) and distinct pastel icon tiles. Focus, microphone off, and connecting states always pair color with an icon and explicit French text label.

- **Primary (`#3045F0`) & Pressed (`#2031C1`):** Main voice controls, active navigation state, coaching hero panel, and visible 2px focus rings.
- **Charcoal (`#131A31`) & Text Secondary (`#536078`):** High-contrast ink and secondary metadata on white and cool daylight surfaces.
- **Background (`#F2F5FE`), Surface (`#FFFFFF`) & Line (`#DFE5F3`):** Cool-tinted canvas with crisp white rounded modules and 1px hairline borders.
- **Module Accents:** Soft Blue (`#E8EDFF`), Mint (`#CBF7E5`), Soft Lilac (`#EEE8FF`), and Soft Butter (`#FFF2CA`) differentiate practice modes and status tiles.

```yaml
colors:
  primary: "#3045F0"
  pressed: "#2031C1"
  charcoal: "#131A31"
  text-secondary: "#536078"
  soft-blue: "#E8EDFF"
  mint: "#CBF7E5"
  soft-lilac: "#EEE8FF"
  soft-butter: "#FFF2CA"
  line: "#DFE5F3"
  light:
    primary: "#3045F0"
    on-primary: "#FFFFFF"
    primary-container: "#E8EDFF"
    on-primary-container: "#131A31"
    secondary: "#536078"
    on-secondary: "#FFFFFF"
    secondary-container: "#EEE8FF"
    on-secondary-container: "#131A31"
    tertiary: "#0D5C43"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#CBF7E5"
    on-tertiary-container: "#063827"
    error: "#C62828"
    on-error: "#FFFFFF"
    error-container: "#FFE8E8"
    on-error-container: "#5F0A0A"
    success: "#0D5C43"
    on-success: "#FFFFFF"
    success-container: "#CBF7E5"
    on-success-container: "#063827"
    warning: "#7A5200"
    on-warning: "#FFFFFF"
    warning-container: "#FFF2CA"
    on-warning-container: "#332100"
    background: "#F2F5FE"
    on-background: "#131A31"
    surface: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F9FF"
    surface-container: "#E8EDFF"
    surface-container-high: "#DFE5F3"
    on-surface: "#131A31"
    on-surface-variant: "#536078"
    outline: "#536078"
    outline-variant: "#DFE5F3"
    inverse-surface: "#131A31"
    inverse-on-surface: "#FFFFFF"
```

## Typography

**Bricolage Grotesque** (Bold 700) leads all display headings, coaching hero titles, and section titles with friendly geometric character. **Inter** serves all body copy, English transcript utterances, navigation items, and buttons for effortless legibility across desktop and mobile. **JetBrains Mono** marks keyboard shortcuts.

```yaml
typography:
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.6px
  display-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Bricolage Grotesque"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.2px
  utterance-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: -0.1px
  utterance-lg-mobile:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Built on a strict **4px / 8px** layout grid. At desktop (`1440px`), a compact fixed left navigation rail (`232px`) with the Parlé waveform brand sits beside generous main content (`#F2F5FE` canvas with white `#FFFFFF` modules). During active sessions and guided lessons, a `320px` right contextual phrase library accompanies the centered transcript.

At mobile (`390px`), a clean top header pairs with a 4-destination bottom navigation bar (**Atelier**, **Scènes**, **Leçons**, **Révision**) and `44px+` touch targets.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  nav-width: 232px
  context-width: 320px
```

## Elevation & Depth

White modules (`#FFFFFF`) sit cleanly on the `#F2F5FE` canvas, bounded by crisp `1px` `#DFE5F3` borders (`border-line`). Primary coaching surfaces and active voice control bars use solid electric ultramarine (`#3045F0`) with white text (`#FFFFFF`), keeping hierarchy clear without heavy drop shadows or blur.

## Shapes

Disciplined rounded modules define the friendly V2 character: `16px` (`rounded-md`) for standard cards and panels, `20px`–`24px` (`rounded-lg` / `rounded-xl`) for hero coaching surfaces and main containers, `12px` (`rounded`) for inputs and icon tiles, and `9999px` (`rounded-full`) for pill-shaped Micro/Clavier controls and status badges.

```yaml
rounded:
  none: 0px
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions snap cleanly within `120ms` (`state-change`) for button presses (`#3045F0` → `#2031C1`), focus rings, and pill toggles. Contextual sheets on mobile animate in `200ms` (`drawer-toggle`). Active voice waveforms animate only when the microphone or coach audio is live.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  drawer-toggle:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **French UI, English practice:** All navigation, headings, coaching prompts, and status labels are in natural French (`tu` form). All dialogue, phrases, and pronunciation targets remain in natural English.
- **Accessible state clarity:** Focus (`2px` `#3045F0` outline), microphone muted (« Micro coupé » + icon), and connecting (« Connexion… » + icon) never rely on color alone.

## Components

- [Button](components/button.html) — `button-primary`, `button-primary-disabled`, `button-secondary`, `button-icon`, `button-with-icon`
- [Typography](components/typography.html) — `typography-display`, `typography-utterance`, `typography-body`, `typography-label`, `typography-mono`
- [Badge](components/badge.html) — `badge-status-turn`, `badge-status-coach`, `badge-status-muted`, `badge-numeric`, `badge-error`
- [Card](components/card.html) — `card-outlined`, `card-interactive`
- [Input Field](components/input-field.html) — `input-field-text`
