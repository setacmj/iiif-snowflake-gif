# IIIF Snowflake GIF Generator

A 100% client-side web tool that turns any CORS-enabled [IIIF](https://iiif.io/) image (or Wellcome Collection work link) into a seamlessly looping **D6 kaleidoscope snowflake GIF**.

**Live site:** https://setacmj.github.io/iiif-snowflake-gif/

## Features

- Accepts IIIF `info.json` URLs, base URIs, full IIIF image URLs, or `wellcomecollection.org/works/...` links.
- Includes six one-click Wellcome Collection Christmas presets (Plum Pudding, Undertaker's Visit, Mistletoe, Father Christmas, Middlesex Hospital Party, and Four Dogs at Dinner).
- Six snowflake morphologies (Cathedral Rosette, Sectored Plate, Stellar Dendrite, Radiant Star Plate, Fernlike Filigree, Double-Plate Star).
- Interactive sample-center picker, radius, frame count, loop duration, export size, background theme, and optional gentle outer spin.
- Exports a tightly cropped looping GIF (or crisp PNG still) directly in the browser with no external CDN or server required.
- Local image upload fallback for IIIF servers that block cross-origin canvas access (`CORS`).
- Shareable URL parameters: `?iiif=<url>&shape=<rosette|sectored|dendrite|star|filigree|double>`.

## Credits

- GIF encoding powered by [gifenc](https://github.com/mattdesl/gifenc) (MIT License), bundled locally in `vendor/`.
- Preset archival images from [Wellcome Collection](https://wellcomecollection.org) (five Public Domain Mark; Borwick's Baking Powder Father Christmas trade card is CC-BY 4.0).
