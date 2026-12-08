---
name: Local image preview decoding
description: Replit preview behavior for local images in full-page screenshots
---
For below-the-fold portrait images, `loading="eager"` alone did not make Replit full-page screenshots display local PNGs; `decoding="sync"` did. The assets and URLs were valid even while the screenshot showed empty cards.

**Why:** the preview screenshot captured the images before asynchronous decoding completed; confirm the asset URL before treating a blank preview as a broken file.

**How to apply:** for full-page previews with local portrait or hero images, use synchronous decoding when eagerly loaded images still appear blank.
