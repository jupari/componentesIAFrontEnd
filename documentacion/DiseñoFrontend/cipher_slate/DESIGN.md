# Design System Document: The Precision Editorial

## 1. Overview & Creative North Star
### Creative North Star: "The Architectural Ledger"
In the world of AI document processing, trust is not built through flashy animations, but through clinical precision and editorial clarity. This design system moves away from the "cluttered dashboard" trope of enterprise SaaS. Instead, it adopts **The Architectural Ledger**—a philosophy that treats data as a high-end publication. 

We break the "template" look by utilizing intentional asymmetry, expansive negative space to frame dense data, and a "No-Line" architecture. By removing traditional borders and boxes, we create a fluid, sophisticated environment where the AI’s insights feel integrated, not just "inputted."

---

## 2. Colors & Tonal Depth
Our palette is rooted in deep oceanic blues (`primary`) and surgical teals (`tertiary`), balanced by a sophisticated range of "cool whites" and "weighted greys."

### The "No-Line" Rule
**Explicit Instruction:** Traditional 1px solid borders for sectioning are prohibited. Boundaries must be defined solely through:
- **Background Color Shifts:** Use `surface-container-low` for a sidebar sitting on a `surface` background.
- **Tonal Transitions:** Define workspace areas by moving from `surface-container-lowest` (the "paper" level) to `surface-container` (the "desk" level).

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of materials.
- **Level 0 (Foundation):** `surface` or `surface-bright` for the main application background.
- **Level 1 (The Canvas):** `surface-container-low` for primary work areas or large document viewers.
- **Level 2 (The Artifact):** `surface-container-lowest` for cards, data rows, or JSON blocks. This creates a "lifted" effect through brightness rather than shadow.

### The "Glass & Gradient" Rule
To escape the "flat SaaS" look:
- **Floating Modals:** Use `surface` at 80% opacity with a `24px` backdrop-blur. 
- **CTAs:** Apply a subtle linear gradient from `primary` (#004355) to `primary_container` (#005c73) at a 135-degree angle. This adds "visual soul" and a tactile, premium weight to actions.

---

## 3. Typography
We use a high-contrast pairings of **Manrope** (Display/Headline) and **Inter** (Title/Body) to bridge the gap between technical utility and editorial elegance.

*   **Editorial Authority (Manrope):** Used for headers to provide a modern, geometric structure. `display-lg` (3.5rem) should be used sparingly for empty states or landing hero moments to establish scale.
*   **Technical Precision (Inter):** Used for all data-dense areas. `body-md` (0.875rem) is our workhorse for document metadata.
*   **JSON & Code:** While not in the primary scale, all JSON code blocks must use a monospaced font (e.g., JetBrains Mono) at `0.75rem` to maintain readability within dense extractions.

---

## 4. Elevation & Depth
In this system, depth is a function of light and layering, not structural scaffolding.

### The Layering Principle
Stacking tiers is the primary method of organization. Place a `surface-container-lowest` card on a `surface-container-high` background to create natural separation.

### Ambient Shadows
Shadows are reserved only for elements that physically "hover" (Dropdowns, Floating Action Buttons).
- **Spec:** Blur: `32px`, Spread: `-4px`, Opacity: `6%`.
- **Color:** Use a tinted shadow based on `on-surface` (#191C1D) to ensure the shadow feels like a natural obstruction of light, not a grey smudge.

### The "Ghost Border"
If accessibility requires a container boundary (e.g., in high-density data tables), use a **Ghost Border**: `outline-variant` (#BFC8CC) at **15% opacity**. This provides a hint of structure without interrupting the visual flow.

---

## 5. Components

### File Uploaders (The "Drop-Zone")
- **Base:** `surface-container-low` with a dashed Ghost Border.
- **State:** On drag-over, transition background to `secondary_container` and add a `2px` solid `primary` stroke. 
- **Typography:** Use `title-md` for the "Drop files here" prompt to ensure authority.

### Progress Bars & Status Indicators
- **The Processing State:** Use a "shimmer" gradient moving from `tertiary` to `tertiary_container`. 
- **Status Pills:** 
    - **Pending:** `secondary_container` text on `surface-container-highest`.
    - **Processing:** `tertiary_fixed_dim` background with `on_tertiary_fixed` text.
    - **Completed:** `primary_fixed` background with `on_primary_fixed` text.
    - **Failed:** `error_container` background with `on_error_container` text.
- **Rule:** All status pills use `Roundedness: full` for high-contrast shape recognition against rectangular data.

### JSON Code Blocks
- **Container:** `inverse_surface` (#2E3132) with `8px` padding.
- **Syntax Highlighting:** Use `on_tertiary_container` for keys and `primary_fixed` for strings. This maintains the "trustworthy teal/blue" palette even in code.

### Buttons
- **Primary:** Gradient-filled (`primary` to `primary_container`), `Roundedness: md`.
- **Secondary:** Transparent with a Ghost Border.
- **Tertiary:** Text-only using `primary` color, strictly for low-emphasis actions.

---

## 6. Do’s and Don’ts

### Do
- **Do** use `surface-container` tiers to group related AI metadata.
- **Do** use `headline-sm` for section titles to create a clear vertical rhythm.
- **Do** utilize "Glassmorphism" for sticky headers to allow document content to peak through as the user scrolls.

### Don't
- **Don't** use 1px solid black or dark grey borders. If you feel you need a line, use a background color change instead.
- **Don't** use standard "Success Green." Use our `tertiary` teals (#00453F) to maintain the sophisticated brand identity.
- **Don't** crowd the data. If a table feels tight, increase the vertical padding of rows using the `xl` (0.75rem) spacing token rather than adding divider lines.