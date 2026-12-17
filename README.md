# Artwork Preflight Checker

An offline raster artwork quality checklist for graphic designers and print production teams.

## Use it
1. Download the repository and open `index.html` in a modern browser.
2. Enter the finished physical size, bleed per side, minimum required PPI, and allowed aspect ratio difference.
3. Select one or more raster images. Each file is decoded locally.
4. Review effective horizontal and vertical PPI, aspect ratio mismatch and any warnings. Export a CSV report if needed.

No account, build system, third-party dependencies, or server is required. The page does not upload files anywhere.

## What is measured
- Required pixel dimensions are rounded up from (trim + twice the bleed) × PPI / 25.4.
- Effective PPI is calculated in both axes against the full requested canvas.
- Aspect mismatch is the absolute relative difference between artwork and target width-to-height ratios.
- Up to 20 PNG, JPEG, WebP, GIF, BMP or AVIF files (subject to browser decoding support), with a 50 MB file-size limit.

## Limits
This is a raster screening tool, not a complete production preflight. Passing does not prove image sharpness or that artwork extends into the bleed. PDF and AI files, spot colours, ICC profiles, overprints, image compression artefacts and actual artwork content are not inspected. Animated files are checked by the decoded bitmap dimensions, not every frame. Large decoded images may exceed device resources even under the file-size limit. Use your printer's specifications and final inspection.

## Version 0.2.0

Preflight results and CSV now show the maximum native (uncropped) image width and height in millimetres at the specified target PPI. A 3000 × 1500 pixel file at 300 PPI supports 254 × 127 mm. This is a sizing reference, not proof of artwork quality or bleed content.


## Tests
Run `node test.js` (Node 18+). The tests cover resolution and aspect calculations, boundaries, and CSV quoting. Actual file decoding and interface should also be checked manually in the target browser.

The GitHub Actions workflow also runs the Node tests on push and pull requests (Node 22 and 24). Browser and device-specific checks remain manual.

## Contributing
Report reproducible defects with sample dimensions and expected results. Please use synthetic or publicly licensed artwork when reporting problems. Small, focused improvements and regression tests are welcome.

## License
MIT — see LICENSE.
