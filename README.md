# GeoFS VisualFX
(quick preface the Ambient Occlusion looks really bad and makes the sim blurry, set that to zero in the VisualFX panel)
**Version:** 0.3.2  
**Platform:** GeoFS  
**Type:** Tampermonkey Userscript

## Overview

GeoFS VisualFX is a GPU-based visual enhancement add-on for GeoFS. It improves the overall appearance of the simulator using real-time post-processing effects.

The addon adds adjustable visual settings, customizable presets, and an in-game control panel, allowing users to fine-tune the simulator's appearance.

## Features

- **Bloom:** Adds a glow effect to bright areas.
- **Sharpening:** Enhances image clarity and edge definition.
- **Contrast:** Adjusts the difference between light and dark areas.
- **Saturation:** Controls color intensity.
- **Warmth:** Adds warmer color tones.
- **Vignette:** Adds subtle darkening around the edges of the screen.

## Presets

VisualFX includes three built-in presets:

| Preset | Description |
|---|---|
| MSFS Daylight | Balanced visual enhancement |
| Clear Skies | Clearer, sharper appearance |
| Golden Hour | Warmer colors and stronger glow |

You can also manually adjust every available setting using the sliders.

## Installation

1. Install the Tampermonkey browser extension.
2. Open the Tampermonkey dashboard.
3. Create a new userscript.
4. Replace the default code with the GeoFS VisualFX script.
5. Save the script.
6. Open or reload [GeoFS](https://www.geo-fs.com/).

## How to Use

1. Launch GeoFS.
2. Locate the **VisualFX** button on the bottom toolbar.
3. Click it to open the settings panel.
4. Select a preset or adjust the sliders.
5. Click the X button to close the panel.

Use **Reset Settings** to return the visual controls to their default neutral values.

## Technical Information

VisualFX uses CesiumJS post-processing through `Cesium.PostProcessStage`.

The custom GPU fragment shader processes the rendered color texture to apply:

- Image sharpening
- Contrast adjustment
- Saturation adjustment
- Color warmth
- Vignette

Bloom is handled separately through Cesium's built-in bloom post-processing stage.

The shader does not use depth-based processing, ambient occlusion, or atmospheric haze.

## Compatibility

- GeoFS
- Tampermonkey
- CesiumJS

The script waits for the GeoFS viewer to initialize before installing its effects.

## Performance

VisualFX uses GPU-based post-processing. Performance may vary depending on your graphics hardware, browser, and simulator settings.

Higher sharpening and bloom values may have a greater visual or performance impact.

## Version History

### v0.3.2
- Restored the original color-based post-processing approach.
- Removed experimental depth-based haze and ambient occlusion.
- Added adjustable visual settings.
- Added three visual presets.
- Added an in-game toolbar button.
- Improved cleanup of previous VisualFX versions.

## Before:
<img width="1311" height="601" alt="Screenshot 2026-12-16 180504" src="https://github.com/user-attachments/assets/84807cd8-17c5-4446-b9ee-e5d7cd290d86" />

## After:
<img width="1456" height="542" alt="Screenshot 2026-12-16 180445" src="https://github.com/user-attachments/assets/f2c5bed3-fe16-47fb-b499-18424d89d570" />

## Before:
<img width="1197" height="610" alt="Screenshot 2026-12-16 180557" src="https://github.com/user-attachments/assets/b9935bed-ac82-41d2-817e-a0ab31f40419" />

## After:
<img width="1348" height="636" alt="Screenshot 2026-12-16 180540" src="https://github.com/user-attachments/assets/aa463375-35c7-456e-a661-d237f29270d2" />

## Before:
<img width="1365" height="817" alt="Screenshot 2026-12-16 180739" src="https://github.com/user-attachments/assets/af3401f5-9685-42a7-b1c6-addf4b8a02f6" />

## After:
<img width="1366" height="817" alt="Screenshot 2026-12-16 180932" src="https://github.com/user-attachments/assets/233017a2-5376-4f92-aeba-a0abcd2b1580" />

---
Personally I don't love how this looks right now but im gonna work on it to make it better!

*GeoFS VisualFX is an independent community add-on and is not an official GeoFS product.*
