// ==UserScript==
// @name         GeoFS VisualFX
// @namespace    GeoFS
// @version      0.3.2
// @description  GPU visual enhancement for GeoFS
// @match        https://www.geo-fs.com/*
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    const VERSION = '0.3.2';
    const API_KEY = '__visualFX032';

    const waitForGeoFS = setInterval(() => {
        if (!window.geofs?.api?.viewer?.scene) return;

        clearInterval(waitForGeoFS);
        initialize();
    }, 500);

    function initialize() {
        const scene = geofs.api.viewer.scene;
        const stages = scene.postProcessStages;

        // Remove previous VisualFX versions and their post-process stages.
        for (const key of [
            '__visualFX032',
            '__visualFX031',
            '__visualFX03',
            '__visualFX02'
        ]) {
            const old = window[key];

            if (old?.destroy) {
                try {
                    old.destroy();
                } catch (error) {
                    console.warn('[VisualFX] Previous cleanup failed:', error);
                }
            } else if (old?.stage) {
                try {
                    stages.remove(old.stage);
                } catch (_) {}
            }

            try {
                delete window[key];
            } catch (_) {}
        }

        document.getElementById('gfx-panel')?.remove();
        document.getElementById('gfx-style')?.remove();
        document.getElementById('gfx-toolbar-button')?.remove();

        // --------------------------------------------------
        // SETTINGS
        // --------------------------------------------------

        const settings = {
            bloom: 20,
            sharp: 18,
            contrast: 106,
            saturation: 105,
            warmth: 8,
            vignette: 0
        };

        // --------------------------------------------------
        // GPU COLOR SHADER
        // No depth processing, haze, or ambient occlusion.
        // --------------------------------------------------

        const shader = `
            uniform sampler2D colorTexture;
            in vec2 v_textureCoordinates;

            uniform float uSharp;
            uniform float uContrast;
            uniform float uSaturation;
            uniform float uWarmth;
            uniform float uVignette;

            void main() {
                vec2 uv = v_textureCoordinates;

                vec3 color = texture(colorTexture, uv).rgb;

                // Sharpening
                vec2 px = 1.0 / czm_viewport.zw;

                vec3 north = texture(
                    colorTexture, uv + vec2(0.0, px.y)
                ).rgb;

                vec3 south = texture(
                    colorTexture, uv - vec2(0.0, px.y)
                ).rgb;

                vec3 east = texture(
                    colorTexture, uv + vec2(px.x, 0.0)
                ).rgb;

                vec3 west = texture(
                    colorTexture, uv - vec2(px.x, 0.0)
                ).rgb;

                vec3 average =
                    (north + south + east + west) * 0.25;

                color += (color - average) * uSharp;

                // Contrast
                color = (color - 0.5) * uContrast + 0.5;

                // Saturation
                float luminance = dot(
                    color,
                    vec3(0.2126, 0.7152, 0.0722)
                );

                color = mix(
                    vec3(luminance),
                    color,
                    uSaturation
                );

                // Warmth
                color *= mix(
                    vec3(1.0),
                    vec3(1.025, 1.0, 0.965),
                    uWarmth
                );

                // Vignette
                float distanceFromCenter =
                    distance(uv, vec2(0.5));

                float vignette = smoothstep(
                    0.35, 0.85, distanceFromCenter
                );

                color *= 1.0 - vignette * uVignette;

                out_FragColor = vec4(
                    clamp(color, 0.0, 1.0), 1.0
                );
            }
        `;

        const stage = stages.add(
            new Cesium.PostProcessStage({
                name: 'GeoFS_VisualFX_032',
                fragmentShader: shader,
                uniforms: {
                    uSharp: () => settings.sharp / 100,
                    uContrast: () => settings.contrast / 100,
                    uSaturation: () => settings.saturation / 100,
                    uWarmth: () => settings.warmth / 100,
                    uVignette: () => settings.vignette / 100
                }
            })
        );

        // --------------------------------------------------
        // BLOOM
        // --------------------------------------------------

        const bloom = stages.bloom;

        function updateBloom() {
            if (!bloom) return;

            bloom.enabled = settings.bloom > 0;

            bloom.uniforms.glowOnly = false;
            bloom.uniforms.contrast = 110;
            bloom.uniforms.brightness =
                -0.52 + settings.bloom * 0.002;

            bloom.uniforms.delta = 1.0;
            bloom.uniforms.sigma = 2.0;
            bloom.uniforms.stepSize = 1.5;
        }

        // --------------------------------------------------
        // INTERFACE DESIGN
        // --------------------------------------------------

        const style = document.createElement('style');
        style.id = 'gfx-style';

        style.textContent = `
            #gfx-panel {
                position: fixed;
                bottom: 48px;
                left: 12px;
                top: auto;
                right: auto;
                width: 280px;
                padding: 16px;
                box-sizing: border-box;
                background: rgba(13,20,29,.97);
                color: #edf4fa;
                font: 13px Arial,sans-serif;
                border: 1px solid #536d86;
                border-radius: 9px;
                z-index: 999999;
                box-shadow: 0 8px 30px #000b;
                display: none;
            }

            #gfx-panel h2 {
                margin: 0;
                color: #a9d9ff;
                font-size: 20px;
            }

            #gfx-panel .gfx-subtitle {
                color: #8298ad;
                font-size: 10px;
                letter-spacing: 1.5px;
                margin: 4px 0 14px;
            }

            #gfx-panel .gfx-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            #gfx-panel .gfx-close {
                background: transparent;
                border: none;
                color: #b9c8d7;
                font-size: 20px;
                cursor: pointer;
            }

            #gfx-panel label {
                display: block;
                margin-top: 12px;
            }

            #gfx-panel input {
                width: 100%;
                margin-top: 7px;
                accent-color: #73b9ef;
                cursor: pointer;
            }

            #gfx-panel .gfx-value {
                float: right;
                color: #a9d9ff;
            }

            #gfx-panel .gfx-presets {
                display: flex;
                gap: 5px;
                flex-wrap: wrap;
            }

            #gfx-panel button.gfx-preset,
            #gfx-panel button.gfx-reset {
                background: #263e55;
                border: 1px solid #506c85;
                color: white;
                padding: 7px 9px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 11px;
            }

            #gfx-panel button:hover {
                background: #42698a;
            }

            #gfx-panel .gfx-section {
                border-top: 1px solid #33485c;
                margin-top: 14px;
                padding-top: 12px;
            }

            #gfx-panel .gfx-status {
                color: #83c9a3;
                font-size: 11px;
                margin-top: 12px;
            }

            #gfx-toolbar-button {
                color: white !important;
                cursor: pointer !important;
                font-size: inherit !important;
                font-family: inherit !important;
            }

            #gfx-toolbar-button.gfx-active {
                background: rgba(72,126,164,.75) !important;
                color: white !important;
            }
        `;

        document.head.appendChild(style);

        // --------------------------------------------------
        // SETTINGS PANEL
        // --------------------------------------------------

        const panel = document.createElement('div');
        panel.id = 'gfx-panel';

        panel.innerHTML = `
            <div class="gfx-header">
                <h2>✦ VisualFX</h2>
                <button class="gfx-close" id="gfx-close">×</button>
            </div>

            <div class="gfx-subtitle">
                GEOFS POST-PROCESSING ${VERSION}
            </div>

            <div class="gfx-presets">
                <button class="gfx-preset" data-preset="msfs">
                    MSFS Daylight
                </button>

                <button class="gfx-preset" data-preset="clear">
                    Clear Skies
                </button>

                <button class="gfx-preset" data-preset="golden">
                    Golden Hour
                </button>
            </div>

            <div id="gfx-controls"></div>

            <div class="gfx-section">
                <button class="gfx-reset" id="gfx-reset">
                    Reset Settings
                </button>
            </div>

            <div class="gfx-status">
                ● GPU ENGINE ACTIVE
            </div>
        `;

        document.body.appendChild(panel);

        // --------------------------------------------------
        // SLIDERS
        // --------------------------------------------------

        const controls = document.getElementById('gfx-controls');

        const definitions = [
            ['bloom', 'Bloom', 0, 100],
            ['sharp', 'Sharpening', 0, 60],
            ['contrast', 'Contrast', 70, 140],
            ['saturation', 'Saturation', 60, 150],
            ['warmth', 'Warmth', 0, 100],
            ['vignette', 'Vignette', 0, 80]
        ];

        definitions.forEach(([key, title, min, max]) => {
            const label = document.createElement('label');

            label.innerHTML = `
                ${title}
                <span class="gfx-value" id="gfx-value-${key}">
                    ${settings[key]}
                </span>
            `;

            const slider = document.createElement('input');

            slider.type = 'range';
            slider.min = min;
            slider.max = max;
            slider.value = settings[key];

            slider.addEventListener('input', () => {
                settings[key] = Number(slider.value);

                document.getElementById(
                    'gfx-value-' + key
                ).textContent = slider.value;

                updateBloom();
            });

            label.appendChild(slider);
            controls.appendChild(label);
        });

        // --------------------------------------------------
        // PRESETS
        // --------------------------------------------------

        const presets = {
            msfs: [20, 18, 106, 105, 8, 0],
            clear: [15, 22, 104, 108, 2, 0],
            golden: [30, 15, 110, 112, 48, 8]
        };

        function setPreset(values) {
            definitions.forEach(([key], index) => {
                settings[key] = values[index];

                const slider =
                    controls.querySelectorAll('input')[index];

                slider.value = values[index];

                document.getElementById(
                    'gfx-value-' + key
                ).textContent = values[index];
            });

            updateBloom();
        }

        panel.querySelectorAll('[data-preset]').forEach(button => {
            button.addEventListener('click', () => {
                setPreset(presets[button.dataset.preset]);
            });
        });

        document.getElementById('gfx-reset').onclick = () => {
            setPreset([0, 0, 100, 100, 0, 0]);
        };

        // --------------------------------------------------
        // GEOFS BOTTOM TOOLBAR
        // --------------------------------------------------

        let toolbarButton = null;

        function installToolbarButton() {
            const toolbar = document.querySelector(
                '.geofs-ui-bottom'
            );

            if (!toolbar || toolbarButton?.isConnected) {
                return !!toolbarButton?.isConnected;
            }

            toolbarButton = document.createElement('button');

            toolbarButton.id = 'gfx-toolbar-button';
            toolbarButton.type = 'button';

            toolbarButton.className =
                'mdl-button mdl-js-button geofs-f-standard-ui';

            toolbarButton.textContent = 'VisualFX';
            toolbarButton.title = 'Open VisualFX settings';

            toolbarButton.addEventListener('click', () => {
                const isOpen = panel.style.display !== 'none';

                panel.style.display = isOpen ? 'none' : 'block';

                toolbarButton.classList.toggle(
                    'gfx-active',
                    !isOpen
                );
            });

            toolbar.appendChild(toolbarButton);

            return true;
        }

        document.getElementById('gfx-close').onclick = () => {
            panel.style.display = 'none';
            toolbarButton?.classList.remove('gfx-active');
        };

        // Keep checking in case GeoFS creates its toolbar late.
        const toolbarWatcher = setInterval(() => {
            if (installToolbarButton()) {
                clearInterval(toolbarWatcher);
            }
        }, 1000);

        installToolbarButton();

        // --------------------------------------------------
        // PUBLIC CONTROLS
        // --------------------------------------------------

        window[API_KEY] = {
            version: VERSION,
            stage,
            scene,
            settings,
            presets,
            setPreset,

            close() {
                panel.style.display = 'none';
                toolbarButton?.classList.remove('gfx-active');
            },

            open() {
                panel.style.display = 'block';
                toolbarButton?.classList.add('gfx-active');
            },

            destroy() {
                try {
                    stages.remove(stage);
                } catch (_) {}

                if (bloom) bloom.enabled = false;

                panel.remove();
                style.remove();
                toolbarButton?.remove();

                clearInterval(toolbarWatcher);

                if (window[API_KEY] === this) {
                    delete window[API_KEY];
                }
            }
        };

        updateBloom();

        console.log(
            'GeoFS VisualFX ' + VERSION +
            ' initialized successfully!'
        );
    }
})();
