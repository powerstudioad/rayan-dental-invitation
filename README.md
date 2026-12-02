# Rayan Dental Clinic — Grand Opening Digital Invitation

Minimalist, luxury animated digital invitation website for the grand opening of **Rayan Dental Clinic (دندانپزشکی رایان)**.

## Files

- `index.html` — Semantic Persian RTL (`dir="rtl"`, `lang="fa"`) markup, Open Graph metadata, cinematic intro overlay, and invitation card
- `styles.css` — Warm ivory, soft cream, and burnished gold (`#CC902C`) visual identity, intro curtain reveal, shimmer effects, mobile-first layout, and `prefers-reduced-motion` support
- `script.js` — Intro sequence timing with skip/replay controls, lightweight floating gold dust canvas particles, desktop pointer glow, and copy/share micro-interactions
- `logo.png` — Transparent Rayan Dental Center brand emblem

## Local Preview

```bash
python3 -m http.server 8090
```

## Dual Deployment

- **VPS IP Access:** Served via the existing Dockerized Nginx container on `http://91.107.132.185:8090`.
- **GitHub Pages (HTTPS):** Automatically deployed from the `main` branch via [deploy-pages.yml](.github/workflows/deploy-pages.yml) to `https://powerstudioad.github.io/rayan-dental-invitation/`. Pushing updates to `main` publishes to GitHub Pages without modifying the VPS server configuration.
