# Mobile verification

Checked 320,360,375,390,414,430,600,768 CSS-pixel widths and 740×360 landscape in touch-enabled Chromium/Edge emulation. All five routes checked for page overflow and offscreen text; diagram text checked against clipped container and caption boundaries. Loaded visible images before captures. Four previews at every viewport tested by touch, scrolling to their final link, and closing. Light/dark axe checks at320 and390.

Changes: phone monogram given adequate space; screenshot captions placed beneath images; workflow steps resized to prevent clipping on phones and narrow tablet columns; mobile form inputs/select use16px; contact heading rows accommodate wrapping. Existing desktop design and all project ordering preserved. Calendar is intentionally horizontally scrollable on phones, not truncated.

See results.json for assertions and after/ for route and section captures. Emulation does not replace testing on a physical iPhone/Android device.
