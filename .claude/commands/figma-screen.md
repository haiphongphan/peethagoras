---
description: Implement one screen from the Figma file
argument-hint: <screen name or Figma frame link>
---

Implement the screen "$ARGUMENTS" from Figma.

1. Find the frame link in `docs/FIGMA.md` (or use the link given). Call the Figma MCP `get_design_context` on it, then `get_screenshot`.
2. Reuse tokens in `src/ui/theme.css` and existing components in `src/ui/components/`; create new components only when nothing fits, named like the Figma component.
3. Export needed images/icons into `src/assets/`.
4. If the screen contains the playfield, only reserve its area; the Canvas renderer draws inside it.
5. Run the dev server, compare with the Figma screenshot, and list remaining visual differences for me.
