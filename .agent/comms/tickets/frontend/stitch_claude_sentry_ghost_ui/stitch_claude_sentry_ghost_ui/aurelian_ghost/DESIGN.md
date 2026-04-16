```markdown
# Design System Strategy: The Ethereal Architect

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Ethereal Architect."** 

This system moves away from the "flatness" of modern SaaS and instead embraces a holographic, editorial aesthetic that suggests both state-of-the-art developer utility and high-end luxury. It is designed to feel like a digital artifact—precise, light-filled, and intentional. 

To break the "standard template" look, we prioritize **intentional asymmetry** and **overlapping spatial depth**. Elements should not simply sit side-by-side; they should float, stack, and intersect. Use wide margins and generous whitespace to create an "Editorial Gallery" feel, where data is treated with the same reverence as art.

---

## 2. Colors & Surface Philosophy
The palette is rooted in high-contrast sophistication, using the warmth of Ivory and the prestige of Brushed Gold against a deep Obsidian anchor.

### The "No-Line" Rule
Standard 1px solid borders for sectioning are strictly prohibited. Layout boundaries must be defined through:
1.  **Background Shifts:** Transitioning from `surface` (#F8F9FA) to `surface-container-low` (#F3F4F5).
2.  **Tonal Transitions:** Using subtle `surface-variant` washes to define functional zones.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent materials.
*   **Base Layer:** `surface` (#F8F9FA).
*   **Floating Utility:** `surface-container-lowest` (#FFFFFF) with a `backdrop-blur-2xl`.
*   **Nested Content:** Use `surface-container` (#EDEEEF) to "carve out" space within a parent container.

### The Glass & Gradient Rule
To achieve the "Holographic" feel, any component that floats (modals, dropdowns, navigation rails) must use 70% opacity on its background token combined with `backdrop-blur-2xl`. 
*   **Signature Texture:** Main CTAs or active states should utilize a linear gradient from `primary` (#735C00) to `primary-container` (#D4AF37) at a 135-degree angle to provide a "brushed metal" soul.

---

## 3. Typography
The typography strategy creates a dialogue between the humanistic clarity of **Inter** and the technical precision of **JetBrains Mono**.

*   **Display & Headlines (Inter):** High-impact, low-tracking (letter-spacing: -0.02em). These should feel like a premium magazine masthead.
*   **Body (Inter):** Focused on legibility. Use `body-md` for standard text to maintain a lightweight feel.
*   **Labels & Data (JetBrains Mono):** All technical data, metadata, and "developer-utility" strings must use the monospace scale. This anchors the ethereal ivory aesthetic with a sense of "under-the-hood" power.
*   **Hierarchy as Brand:** Use `display-lg` sparingly to anchor pages. The contrast between a massive `display-lg` title and a tiny `label-sm` technical readout creates the "State-of-the-art" tension we desire.

---

## 4. Elevation & Depth
Depth is achieved through **Tonal Layering** and light physics rather than traditional shadows.

*   **The Layering Principle:** Place a `surface-container-lowest` card on a `surface-container-low` background to create "natural lift." 
*   **Ambient Shadows:** When a floating effect is required, shadows must be ultra-diffused. Use the `on-surface` color (#191C1D) at 4% opacity with a blur radius of 40px–60px. It should feel like a soft glow, not a drop shadow.
*   **The Ghost Border:** For accessibility, use a 1px border using the `outline-variant` token at **20% opacity**. This creates a "hairline" shimmer that suggests a boundary without closing off the element.
*   **Inner Glow:** On interactive containers, apply a subtle 1px inner box-shadow (inset) using `primary-fixed` (#FFE088) at 30% opacity to mimic light catching the edge of a glass pane.

---

## 5. Components

### Buttons
*   **Primary:** Gradient fill (Primary to Primary-Container), `on-primary` text, `md` (12px) corners.
*   **Secondary:** `surface-container-lowest` at 70% opacity, `backdrop-blur-md`, with a 1px Ghost Border.
*   **Tertiary:** JetBrains Mono text, all-caps, 1px bottom-border only on hover.

### Input Fields
*   **Base:** `surface-container-low` background.
*   **State:** On focus, the Ghost Border transitions to 100% opacity `primary-container` (#D4AF37) with a subtle inner glow. 
*   **Typography:** Use JetBrains Mono for input text to reinforce the "utility" aspect.

### Cards & Lists
*   **Rule:** Divider lines are forbidden. 
*   **Execution:** Separate list items using 8px of vertical white space or by alternating background tones between `surface` and `surface-container-low`.
*   **Interactive Cards:** Should "lift" by increasing the backdrop-blur intensity rather than darkening the shadow.

### Holographic Tooltips
*   **Style:** `inverse-surface` (#2E3132) background at 85% opacity.
*   **Detail:** 1px Ghost Border in `primary-fixed-dim`. This creates a sharp, high-contrast pop against the ivory background.

---

## 6. Do's and Don'ts

### Do
*   **Do** overlap elements. Let a card bleed over the edge of a container to create depth.
*   **Do** use JetBrains Mono for every single numerical value.
*   **Do** lean into `backdrop-blur-2xl`. It is the "glue" of this design system.
*   **Do** use `ROUND_TWELVE` (0.75rem) for almost everything to maintain a soft, approachable tech feel.

### Don't
*   **Don't** use pure black (#000000). Always use Obsidian (`on-background` #191C1D) for contrast.
*   **Don't** use 100% opaque borders. They break the ethereal "Ghost" illusion.
*   **Don't** use standard "Blue" for links. Use Brushed Gold (`primary`) or deep Slate.
*   **Don't** crowd the interface. If a screen feels full, increase the margins. This system requires "air" to look premium.

---

## 7. Spacing & Grid
This system utilizes a **12-column fluid grid** but encourages "broken" layouts. 
*   Align typography to the grid, but allow glass containers to sit "off-axis" or span 1.5 columns to create a bespoke, custom-coded feel. 
*   Use a base-8 spacing scale, but prioritize large increments (32px, 64px, 128px) to maintain the editorial North Star.```