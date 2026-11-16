# Design direction

## World

An Apple-like product launch page for a personal digital practice: dark charcoal, quiet surfaces, system typography, one blue signal, and a single signature product object. The page should feel deliberate and calm, with every element earning its place.

## First viewport

The hero opens on the promise “Clarity, built in.” A single luminous interface object carries the identity beside the headline. The visitor sees what the practice is about and one clear action without a dense navigation or decorative pathway.

## Type

- System stack: `-apple-system`, BlinkMacSystemFont, SF Pro fallbacks, Helvetica Neue, Arial.
- Display: large semibold sans-serif with tight optical tracking.
- Body: 17–21px for comfortable reading, with sentence-case labels and controls.

## Palette

- Hero charcoal `#0d0e12`
- Hero secondary `#171922`
- Surface `#f5f5f7`
- Soft white `#fbfbfd`
- Primary text `#1d1d1f`
- Secondary text `#6e6e73`
- Rule `#d2d2d7`
- Accent blue `#2997ff`

## Structure

Focused one-page flow: hero, three capability rows, three-step process, one Notes row, contact form, and footer. The current About block, signal strip, and tabbed process are intentionally removed to reduce cognitive load.

## Motion and interaction

Use a short opacity/translate reveal only on initial load. Keep the process static and scannable. The contact form remains future-backend ready with inline success and error states. Respect reduced-motion preferences.
