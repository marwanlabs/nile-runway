# Nile Runway — Product-to-Model Chroma-Key Studio Prompt

Use this prompt to turn **your own real product / outfit photos** (flat-lays, ghost-mannequin shots, hanger photos, or individual garment & shoe images) into a realistic, full-body luxury editorial studio photograph on a **chroma-key screen**—ready for clean, hole-free background removal in `scripts/process-assets.mjs`.

---

## 1. Quick Start

1. **Attach 1–5 product reference images** (e.g., jacket/outerwear, shirt/top, trousers/skirt/dress, belt/bag, shoes) alongside the prompt in your multimodal image generator (e.g. Gemini Image / Nano Banana).
2. **Pick the chroma-key backdrop color** based on your outfit:
   - **Chroma-Key Green (`#00FF00`)** — Use for **all non-green outfits** (white, ivory, cream, beige, sand, camel, navy, black, charcoal, burgundy, blush, powder blue, etc.).
   - **Chroma-Key Blue (`#0000FF`)** — Use for **any outfit containing green** (olive, sage, emerald, forest, khaki-green) so green fabrics stay 100% intact.
3. **Fill in the `{{PLACEHOLDERS}}`** in the Master Prompt below so each attached image (`[Image 1]`, `[Image 2]`, etc.) is mapped to its exact garment or accessory.

### Tips for Best Input Product Photos
- Use well-lit, sharp, front-facing photos (flat-lays, ghost-mannequin, or clean hanger shots).
- Avoid heavy filters or extreme angles so fabric texture, buttons, crests, and colors transfer accurately.
- If you have one photo of a complete laid-out outfit, you can attach just `[Image 1]` and list every piece visible in it.

---

## 2. Master Copy-Paste Prompt

```text
Generate 1 photorealistic, full-body head-to-toe luxury editorial fashion studio photograph (aspect ratio 2:3 vertical portrait) of a {{MODEL_PROFILE}} wearing the EXACT outfit and accessories shown in the attached product reference images.

PRODUCT REFERENCE MAPPING (STRICT FIDELITY):
{{PRODUCT_MAPPING}}

PRODUCT FIDELITY RULES:
- Reproduce every garment, shoe, and accessory from the reference images with 100% accuracy: preserve the exact color, fabric weave, texture, sheen, drape, cut, lapel/collar shape, buttons, zippers, pockets, stitching, embroidery, crests/logos, and prints/plaids.
- Do NOT alter colors, invent extra logos, substitute different shoes, or add unrequested accessories.
- Fit the garments naturally and realistically on the model's body with authentic luxury tailoring, natural fabric folds, and true-to-life proportions.

POSE & FRAMING:
- Full-body head-to-toe shot, centered horizontally and vertically.
- Generous empty margin (~8–10%) above the top of the head and (~8–10%) below the soles of the shoes; the full shoes must be 100% visible and uncropped.
- Confident, relaxed luxury runway/lookbook standing pose facing the camera (arms relaxed naturally at sides or one hand lightly in a pocket), natural editorial expression, looking straight ahead.

STUDIO LIGHTING & CHROMA-KEY BACKGROUND:
- Background and floor: flat, uniform, seamless {{CHROMA_COLOR}} cyclorama with ZERO studio props, ZERO visible floor-to-wall seam line, ZERO paper-roll edges, and ZERO dark shadows cast onto the backdrop or floor.
- Lighting: crisp, soft diffused front editorial studio lighting with clean edge separation and controlled lighting bounce so there is minimal colored spill onto light fabrics, skin tones, and shoes.
- Ensure ZERO {{FORBIDDEN_COLOR}} appears anywhere in the clothing, shoes, or accessories.
- Shot on a medium-format studio fashion camera, 85mm lens, sharp focus head-to-toe, natural skin texture, high-fashion luxury lookbook aesthetic.
```

---

## 3. Ready-to-Use Filled Examples

### Example A — Men's Look on Chroma-Key Green (`#00FF00`)
*Attach 4 product photos: `[Image 1]` blazer, `[Image 2]` shirt, `[Image 3]` trousers, `[Image 4]` loafers.*

```text
Generate 1 photorealistic, full-body head-to-toe luxury editorial fashion studio photograph (aspect ratio 2:3 vertical portrait) of a stylish Middle Eastern/Mediterranean man in his early 30s wearing the EXACT outfit and accessories shown in the attached product reference images.

PRODUCT REFERENCE MAPPING (STRICT FIDELITY):
- [Image 1]: Cream linen double-breasted blazer (worn buttoned)
- [Image 2]: Sky-blue open-collar silk-cotton shirt worn underneath the blazer
- [Image 3]: Matching pleated cream linen tailored trousers
- [Image 4]: Cognac suede penny loafers

PRODUCT FIDELITY RULES:
- Reproduce every garment, shoe, and accessory from the reference images with 100% accuracy: preserve the exact color, fabric weave, texture, sheen, drape, cut, lapel/collar shape, buttons, zippers, pockets, stitching, embroidery, crests/logos, and prints/plaids.
- Do NOT alter colors, invent extra logos, substitute different shoes, or add unrequested accessories.
- Fit the garments naturally and realistically on the model's body with authentic luxury tailoring, natural fabric folds, and true-to-life proportions.

POSE & FRAMING:
- Full-body head-to-toe shot, centered horizontally and vertically.
- Generous empty margin (~8–10%) above the top of the head and (~8–10%) below the soles of the shoes; the full shoes must be 100% visible and uncropped.
- Confident, relaxed luxury runway/lookbook standing pose facing the camera (arms relaxed naturally at sides or one hand lightly in a pocket), natural editorial expression, looking straight ahead.

STUDIO LIGHTING & CHROMA-KEY BACKGROUND:
- Background and floor: flat, uniform, seamless pure bright chroma-key green (#00FF00) cyclorama with ZERO studio props, ZERO visible floor-to-wall seam line, ZERO paper-roll edges, and ZERO dark shadows cast onto the backdrop or floor.
- Lighting: crisp, soft diffused front editorial studio lighting with clean edge separation and controlled lighting bounce so there is minimal colored spill onto light fabrics, skin tones, and shoes.
- Ensure ZERO green appears anywhere in the clothing, shoes, or accessories.
- Shot on a medium-format studio fashion camera, 85mm lens, sharp focus head-to-toe, natural skin texture, high-fashion luxury lookbook aesthetic.
```

---

### Example B — Girls' Green-Garment Look on Chroma-Key Blue (`#0000FF`)
*Attach 3 product photos: `[Image 1]` emerald velvet dress, `[Image 2]` velvet hair bow, `[Image 3]` antique-gold flats.*

```text
Generate 1 photorealistic, full-body head-to-toe luxury editorial fashion studio photograph (aspect ratio 2:3 vertical portrait) of a stylish Middle Eastern/Mediterranean girl (age 7–8) wearing the EXACT outfit and accessories shown in the attached product reference images.

PRODUCT REFERENCE MAPPING (STRICT FIDELITY):
- [Image 1]: Deep emerald-green silk-velvet puff-sleeve evening dress
- [Image 2]: Matching emerald velvet ribbon hair bow worn in her hair
- [Image 3]: Antique-gold leather ankle-strap ballet flats

PRODUCT FIDELITY RULES:
- Reproduce every garment, shoe, and accessory from the reference images with 100% accuracy: preserve the exact color, fabric weave, texture, sheen, drape, cut, lapel/collar shape, buttons, zippers, pockets, stitching, embroidery, crests/logos, and prints/plaids.
- Do NOT alter colors, invent extra logos, substitute different shoes, or add unrequested accessories.
- Fit the garments naturally and realistically on the model's body with authentic luxury tailoring, natural fabric folds, and true-to-life proportions.

POSE & FRAMING:
- Full-body head-to-toe shot, centered horizontally and vertically.
- Generous empty margin (~8–10%) above the top of the head and (~8–10%) below the soles of the shoes; the full shoes must be 100% visible and uncropped.
- Confident, relaxed luxury runway/lookbook standing pose facing the camera, natural editorial expression, looking straight ahead.

STUDIO LIGHTING & CHROMA-KEY BACKGROUND:
- Background and floor: flat, uniform, seamless pure bright chroma-key blue (#0000FF) cyclorama with ZERO studio props, ZERO visible floor-to-wall seam line, ZERO paper-roll edges, and ZERO dark shadows cast onto the backdrop or floor.
- Lighting: crisp, soft diffused front editorial studio lighting with clean edge separation and controlled lighting bounce so there is minimal colored spill onto light fabrics, skin tones, and shoes.
- Ensure ZERO blue appears anywhere in the clothing, shoes, or accessories.
- Shot on a medium-format studio fashion camera, 85mm lens, sharp focus head-to-toe, natural skin texture, high-fashion luxury lookbook aesthetic.
```

---

## 4. Processing the Generated Photo into a Transparent Runway PNG

Once your chroma-key studio photo is generated:

1. Add the source filename to `baseModels` in `scripts/process-assets.mjs` with the matching key mode:
   - `{ mode: 'green' }` → runs `cutoutChromaKeyGreen()` (soft-alpha keying + green-bounce despill)
   - `{ mode: 'blue' }` → runs `cutoutChromaKeyBlue()` (soft-alpha keying + blue-bounce despill)
2. Run the asset pipeline from the repository root:
   ```bash
   node scripts/process-assets.mjs
   ```
3. The transparent, tightly cropped runway model PNG is written to `public/assets/models/` and its cropped piece thumbnails are written to `public/assets/pieces/`.
