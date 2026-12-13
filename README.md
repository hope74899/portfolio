# Rashid Portfolio

Personal portfolio of Muhammad Rashid, full-stack and Shopify developer. Built with Next.js, React and Three.js, with an interactive 3D robot ("Robo") that reacts to clicks and speaks short voice clips.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # robot scene and voice checks
npm run build    # static export to out/
```

## Structure

- `app/` — page, layout, styles, the 3D scene (`scene.js`) and Robo's voice (`RoboVoice.tsx`)
- `public/robo/` — Robo's voice clips (MP3, 24 kHz mono)
- `tests/` — Node checks for the scene and the voice logic
