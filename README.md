# KUROZEN — Official Website

A complete, responsive website for KUROZEN, an independent software brand. Built with plain HTML, CSS, and vanilla JavaScript; it runs directly on GitHub Pages with no build step, packages, or private credentials.

## Run locally

Open `index.html` in a modern browser, or serve this directory with any static file server. No compilation or installation is required. GitHub's public REST API powers the release details; if the API is unavailable, the site falls back to repository and releases links.

## Deploy to GitHub Pages

This repository is named `kurozen-dev.github.io`, so its root is the expected Pages publishing source. In the repository settings, enable GitHub Pages and select the `main` branch and `/ (root)` as the source. Once published, the site is available at <https://kurozen-dev.github.io>.

## Project files

- `index.html` — semantic page structure, navigation, product showcases, studio, updates, and contact.
- `style.css` — responsive liquid-glass visual system, CSS artwork, reduced-motion support.
- `script.js` — accessible mobile navigation, scroll reveals, current year, and live public release integration.

The product visuals are CSS illustrations, so the site does not depend on image files or show broken asset placeholders.

## Release integration

The page reads the latest public release for `KUROZEN-KEYBOARD` and `VYRA-LAUNCHER-` from the unauthenticated GitHub REST API. It displays the actual tag, publication date, release notes, and available asset downloads. A missing public release or API failure is handled gracefully; no release details are fabricated.
