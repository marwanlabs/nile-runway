# Nile Runway — Standalone Chroma-Key Product Packshot Prompt

Use this prompt to generate **clean, standalone luxury e-commerce studio product photos** (flat-lays / invisible ghost-mannequin packshots) on a **chroma-key screen**—with **zero model body, zero skin, zero hands, and zero faces**.

Removing the chroma-key background yields a **transparent PNG** that sits cleanly on pure white (`#FFFFFF`), warm ivory (`#F6F5F2`), or any future UI background color.

---

## 1. Chroma-Key Backdrop Decision Rule

Choose the chroma-key screen color based on the product's color:
- **Chroma-Key Green (`#00FF00`)** — Use for **all non-green products** (white, ivory, cream, beige, sand, camel, navy, black, charcoal, burgundy, blush, powder blue, gold, cognac, etc.).
- **Chroma-Key Blue (`#0000FF`)** — Use for **any green product** (olive, sage, emerald, forest, khaki-green) so green fabrics stay 100% intact.

---

## 2. Master Single-Item Copy-Paste Prompt

Attach `[Image 1]` (either the full runway look photo or a raw photo of the item) and fill in `{{ITEM_DESCRIPTION}}`, `{{CHROMA_COLOR}}`, and `{{FORBIDDEN_COLOR}}`:

```text
Generate 1 photorealistic, 1:1 square luxury e-commerce studio product packshot of ONLY the following standalone item taken from [Image 1]:

ITEM TO ISOLATE:
{{ITEM_DESCRIPTION}}

PRODUCT FIDELITY RULES:
- Reproduce the exact item from [Image 1] with 100% accuracy: preserve its exact color, fabric weave, texture, sheen, buttons, zippers, stitching, pleats, embroidery, crests/logos, and proportions.
- Present the item cleanly on its own (neatly laid flat or invisible ghost-mannequin presentation for structured jackets/dresses; angled 3/4 studio pair for shoes; neatly coiled or flat for belts/sashes/headwear).
- ZERO model, ZERO mannequin, ZERO hanger, ZERO hands, ZERO skin, ZERO face, and ZERO other garments from the outfit.

CHROMA-KEY BACKGROUND & STUDIO LIGHTING:
- Background: flat, uniform, seamless {{CHROMA_COLOR}} chroma-key surface with generous (~12%) empty margin on all four sides, ZERO shadows cast onto the background, ZERO props, ZERO borders, and ZERO text.
- Lighting: soft, even, diffused overhead editorial studio lighting with controlled edge separation to minimize colored light bounce/spill onto light fabrics, metallic leather, and edges.
- Ensure ZERO {{FORBIDDEN_COLOR}} appears anywhere on the product itself.
- Sharp focus across the entire item, high-fashion luxury e-commerce catalog aesthetic (Net-a-Porter / Mr Porter style).
```

---

## 3. Batch 2×2 Grid Copy-Paste Prompt (4 Products in 1 Image)

Use this to generate **4 standalone chroma-key product packshots in a single `1:1` square image** for automatic quadrant slicing and chroma-key removal in `scripts/process-assets.mjs`.
*(Group green products together on `#0000FF` blue-screen sheets and non-green products together on `#00FF00` green-screen sheets.)*

```text
Generate 1 photorealistic 1:1 square luxury e-commerce studio product catalog grid with 4 equal quadrants (2x2 layout) on a flat, uniform, seamless {{CHROMA_COLOR}} chroma-key background.

QUADRANT ITEMS (STRICTLY 1 ITEM PER QUADRANT):
- Top-Left: {{TL_ITEM}}
- Top-Right: {{TR_ITEM}}
- Bottom-Left: {{BL_ITEM}}
- Bottom-Right: {{BR_ITEM}}

STRICT LAYOUT & CHROMA-KEY RULES:
- Each item must be centered cleanly inside its own quadrant with generous (~12%) empty {{CHROMA_COLOR}} margin around it so no item touches the edge or crosses into another quadrant.
- NO borders, NO dividing lines, NO frames, NO boxes, NO text, NO labels, NO numbers, NO shadows cast onto the chroma-key backdrop.
- ZERO models, ZERO mannequins, ZERO hangers, ZERO hands, ZERO faces, ZERO skin.
- Soft, even, diffused overhead editorial studio lighting with minimal colored spill onto the products.
- Ensure ZERO {{FORBIDDEN_COLOR}} appears anywhere on the 4 products.
- Crisp luxury e-commerce catalog photography (Net-a-Porter / Mr Porter style).
```

---

## 4. Ready-to-Use Filled Examples

### Example A — Green Garment on Chroma-Key Blue (`#0000FF`)
```text
Generate 1 photorealistic, 1:1 square luxury e-commerce studio product packshot of ONLY the following standalone item taken from [Image 1]:

ITEM TO ISOLATE:
Deep emerald-green silk-velvet puff-sleeve girls' evening dress, neatly laid flat and centered.

PRODUCT FIDELITY RULES:
- Reproduce the exact item from [Image 1] with 100% accuracy: preserve its exact color, fabric weave, texture, sheen, buttons, zippers, stitching, pleats, embroidery, crests/logos, and proportions.
- Present the item cleanly on its own (neatly laid flat).
- ZERO model, ZERO mannequin, ZERO hanger, ZERO hands, ZERO skin, ZERO face, and ZERO other garments from the outfit.

CHROMA-KEY BACKGROUND & STUDIO LIGHTING:
- Background: flat, uniform, seamless pure bright chroma-key blue (#0000FF) surface with generous (~12%) empty margin on all four sides, ZERO shadows cast onto the background, ZERO props, ZERO borders, and ZERO text.
- Lighting: soft, even, diffused overhead editorial studio lighting with controlled edge separation to minimize blue light bounce/spill onto the fabric.
- Ensure ZERO blue appears anywhere on the dress.
- Sharp focus across the entire item, high-fashion luxury e-commerce catalog aesthetic.
```

### Example B — Non-Green Shoes on Chroma-Key Green (`#00FF00`)
```text
Generate 1 photorealistic, 1:1 square luxury e-commerce studio product packshot of ONLY the following standalone item taken from [Image 1]:

ITEM TO ISOLATE:
Pair of antique-gold metallic leather ankle-strap girls' ballet flats, photographed at a clean 3/4 studio angle.

PRODUCT FIDELITY RULES:
- Reproduce the exact item from [Image 1] with 100% accuracy: preserve its exact color, metallic leather finish, buckle hardware, ankle strap, and proportions.
- ZERO model, ZERO legs, ZERO feet, ZERO socks, ZERO hands, and ZERO other garments.

CHROMA-KEY BACKGROUND & STUDIO LIGHTING:
- Background: flat, uniform, seamless pure bright chroma-key green (#00FF00) surface with generous (~12%) empty margin on all four sides, ZERO shadows cast onto the background, ZERO props, ZERO borders, and ZERO text.
- Lighting: soft, even, diffused overhead editorial studio lighting with controlled edge separation to minimize green light bounce/spill onto the metallic leather.
- Ensure ZERO green appears anywhere on the shoes.
- Sharp focus across the entire pair, luxury e-commerce catalog aesthetic.
```
