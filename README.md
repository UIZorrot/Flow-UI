# Flow UI

CSS-only animated glow border for buttons, cards, search fields, and forms. A short bright highlight travels along the edge; soft blur layers provide the outer glow.

Live demo: open [`index.html`](./index.html) in a browser.

## Features

- Conic-gradient + CSS mask ring (light stays on the border)
- Dual blur layers for near / far glow
- `@property` angle animation for smooth orbit
- Sandbox panel: speed, beam length, intensity, blur, thickness, RGB
- Showcase patterns: always-on, hover, focus

## Quick start

```bash
git clone https://github.com/UIZorrot/Flow-UI.git
cd Flow-UI
# open index.html, or:
npx serve .
```

## Markup

```html
<div class="flow-frame flow-always">
  <span class="flow-ring flow-ring--far" aria-hidden="true"></span>
  <span class="flow-ring flow-ring--blur" aria-hidden="true"></span>
  <span class="flow-ring" aria-hidden="true"></span>
  <button class="glow-button" type="button">Let me glow</button>
</div>
```

Include the stylesheet:

```html
<link rel="stylesheet" href="./flow-glow.css" />
```

## CSS variables

| Variable | Role | Default |
|---|---|---|
| `--flow-speed` | Orbit duration | `4.2s` |
| `--flow-thickness` | Clear edge width | `1.25px` |
| `--flow-blur` / `--flow-blur-far` | Glow radii | `12px` / `22px` |
| `--flow-intensity` | Brightness multiplier | `1` |
| `--flow-rgb` | Theme color (space-separated RGB) | `154 82 255` |
| `--flow-hot-rgb` | Hot core color | `238 209 255` |
| `--flow-opacity` | Ring opacity | `1` |

## Interaction modes

| Class | Behavior |
|---|---|
| `.flow-always` | Continuous glow (primary CTA) |
| `.flow-on-hover` | Dim by default, full on hover / focus-within |
| `.flow-on-focus` | Activates on focus / softens on hover |

Keep continuous full-brightness glow to a few key elements per screen.

## Repo layout

```text
index.html      Interactive sandbox + component showcase
flow-glow.css   Shared flow system + demo styles
flow-glow.js    Sandbox controls (scoped to the preview button)
SKILL.md        Agent skill / authoring guide
```

## Browser support

Requires `conic-gradient`, CSS `mask` / `mask-composite`, and `@property`. Keep both standard and `-webkit-` mask prefixes for production.

Respects `prefers-reduced-motion` (animation paused).

## License

MIT
