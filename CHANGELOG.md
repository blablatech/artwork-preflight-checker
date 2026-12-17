# Changelog

## 0.3.0

- Added artwork scales from 1:1 to 1:100, with final-size calculations and final-output bleed/PPI semantics.
- Added final trim dimensions to the preview and appended working dimensions and scale to CSV reports. Presets reset scale to 1:1.
- Added calculation and UI-handler regression tests for scaled artwork and CSV export.

## 0.2.0

- Preflight results and CSV now show the maximum native (uncropped) image width and height in millimetres at the specified target PPI. A 3000 × 1500 pixel file at 300 PPI supports 254 × 127 mm. This is a sizing reference, not proof of artwork quality or bleed content.
- Added focused regression tests and continuous integration.

## 0.1.0

- Initial release.
