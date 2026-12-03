# Nile Runway — AI Photography Prompts

Reusable chroma-key studio prompts for generating consistent, luxury editorial assets for **NILE RUNWAY — CAIRO** (`Men`, `Boys`, `Girls`).

| Prompt File | Purpose | Output |
| --- | --- | --- |
| [`runway-model-from-products.md`](./runway-model-from-products.md) | Turn your real product/outfit photos into a full-body **chroma-key studio model photo** (`#00FF00` green screen or `#0000FF` blue screen for green garments) | `2:3` portrait `.jpg` → keyed into transparent `public/assets/models/look-*.png` via `node scripts/process-assets.mjs` |
| [`product-packshot-from-model.md`](./product-packshot-from-model.md) | Generate **standalone chroma-key product packshots** (single item or 2×2 batch grid, `#00FF00` green or `#0000FF` blue) with zero model/hands/face for **THE EDIT** drawer | `1:1` square `.jpg` → keyed into transparent `320×320` `public/assets/pieces/*.png` (works on `#FFFFFF` white or any background color) |
