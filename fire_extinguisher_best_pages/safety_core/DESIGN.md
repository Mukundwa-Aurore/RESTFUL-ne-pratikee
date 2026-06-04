---
name: Safety Core
colors:
  surface: '#f6fafe'
  surface-dim: '#d6dade'
  surface-bright: '#f6fafe'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f4f8'
  surface-container: '#eaeef2'
  surface-container-high: '#e4e9ed'
  surface-container-highest: '#dfe3e7'
  on-surface: '#171c1f'
  on-surface-variant: '#434655'
  inverse-surface: '#2c3134'
  inverse-on-surface: '#edf1f5'
  outline: '#747686'
  outline-variant: '#c4c5d7'
  surface-tint: '#2151da'
  primary: '#0037b0'
  on-primary: '#ffffff'
  primary-container: '#1d4ed8'
  on-primary-container: '#cad3ff'
  inverse-primary: '#b7c4ff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#3d445a'
  on-tertiary: '#ffffff'
  tertiary-container: '#545c72'
  on-tertiary-container: '#cdd5ef'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dce1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001551'
  on-primary-fixed-variant: '#0039b5'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#dae2fd'
  tertiary-fixed-dim: '#bec6e0'
  on-tertiary-fixed: '#131b2e'
  on-tertiary-fixed-variant: '#3f465c'
  background: '#f6fafe'
  on-background: '#171c1f'
  surface-variant: '#dfe3e7'
typography:
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 38px
  headline-lg-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
  label-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-margin: 16px
  gutter: 12px
---

## Brand & Style

The brand personality of the design system is focused on **reliability, utility, and precision**. As a system managing critical safety infrastructure, the UI must evoke a sense of professional calm and absolute trustworthiness. 

The design style is **Corporate / Modern** with a lean toward functional minimalism. It prioritizes clarity and speed of information retrieval over decorative elements. The visual language uses a disciplined color palette, structured layout, and a mobile-first philosophy to ensure technicians in the field can interact with the system effortlessly, even in high-pressure environments.

## Colors

This design system utilizes a professional palette anchored by a deep **Safety Blue** primary color, signaling authority and technical competence. 

- **Primary (#1D4ED8):** Used for primary actions, progress indicators, and active states.
- **Secondary (#64748B):** A cool slate gray for secondary information, icons, and supporting text.
- **Tertiary (#0F172A):** A high-contrast navy used for headings and critical text to ensure legibility.
- **Neutral (#F1F5F9):** A soft background gray that reduces eye strain while providing a clean canvas for content.

Surface colors for cards and inputs use a slightly lighter neutral or white to create subtle separation from the background. Success and error states should follow industry standards (Green/Red) but be adjusted to match the saturation levels of the primary blue.

## Typography

The design system uses **Hanken Grotesk** exclusively to maintain a sharp, contemporary, and highly readable interface. Its geometric construction feels engineered and precise, fitting for a safety management tool.

- **Scale:** A tight typographic scale is used to ensure data density remains manageable on mobile screens.
- **Weights:** Bold (700) is reserved for primary page titles; Semi-Bold (600) for section headers and buttons; Regular (400) for all body content.
- **Hierarchy:** High contrast in weight is preferred over large jumps in font size to keep the UI compact.

## Layout & Spacing

The layout philosophy follows a **Fluid Grid** with fixed horizontal margins on mobile devices. 

- **Mobile (up to 599px):** 4-column layout with 16px side margins and 12px gutters. All primary actions should be within easy thumb reach at the bottom of the screen.
- **Tablet/Desktop (600px+):** Transition to a 12-column centered layout with a max-width of 1200px.
- **Rhythm:** An 8px linear scale (base 4px) governs all spacing to create a predictable and harmonious vertical rhythm. Use `md (16px)` for standard padding inside cards and `lg (24px)` for vertical section spacing.

## Elevation & Depth

Visual hierarchy is achieved through a combination of **Tonal Layers** and **Ambient Shadows**.

- **Surfaces:** The background uses the Neutral color, while cards and interactive surfaces use a pure white background to "pop" forward.
- **Shadows:** Use a single, consistent "soft-lift" shadow for cards. This is a low-opacity, highly diffused shadow (e.g., `0px 4px 12px rgba(0, 0, 0, 0.05)`).
- **Depth Levels:**
  - **Level 0 (Background):** Flat, Neutral.
  - **Level 1 (Cards/Inputs):** White surface, 1px subtle border (#E2E8F0).
  - **Level 2 (Active/Floating):** White surface, "soft-lift" shadow, used for modals or active states.

## Shapes

The shape language is **Rounded**, using an 8px (0.5rem) base corner radius. This softens the "industrial" feel of the system, making it more approachable while maintaining a professional structure.

- **Inputs & Small Buttons:** 8px (standard).
- **Large Containers/Cards:** 16px (rounded-lg) to provide a clear container for grouped data.
- **Status Pills:** Fully rounded (pill-shaped) to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary:** Solid Primary Blue background, White text. 8px radius. Height: 48px for mobile accessibility.
- **Secondary:** Transparent background, Primary Blue border and text.
- **Icons:** Use 20px icons within buttons, centered with label.

### Input Fields
- **Default:** White background, 1px border (#CBD5E1), 8px radius.
- **Active:** Primary Blue 2px border on focus.
- **Icons:** Leading icons in Secondary Gray to provide visual cues (e.g., an envelope for email).

### Cards
- Used for individual fire extinguisher records. Should include a bold header, a status badge (Top Right), and key metadata (e.g., "Last Inspected: 12/04/23") in Body-sm.

### Status Chips
- Small, rounded-full indicators. Use color-coding: Green (Pass), Yellow (Warning), Red (Fail/Expired). Text should be uppercase and bold at 10px.

### Lists
- High-density list items for mobile. 1px bottom border between items, 16px vertical padding. Include a chevron icon to indicate drill-down capability.