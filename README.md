# Shekhar Pandey — Developer Portfolio

A fast, zero-build static portfolio built with **HTML5**, **Tailwind CSS (CDN)**, and **Vanilla JavaScript**, featuring an iOS-inspired Liquid Glass UI and ready for direct **GitHub Pages** deployment.

## Structure

```text
.
├── index.html
├── assets/
│   ├── css/style.css
│   ├── js/main.js
│   └── images/
├── .gitignore
└── README.md
```

## Key Features

- **No Build Step / Backend**: Runs directly from `index.html` with relative paths.
- **Theme Support**: `System`, `Light`, and `Dark` modes persisted in `localStorage` with OS sync and zero initial load flicker.
- **Responsive & Accessible**: Optimized across mobile, tablet, and desktop with `prefers-reduced-motion` support and solid-color fallbacks for `backdrop-filter`.
- **Projects**: Lazy-loaded website mini-previews (via `IntersectionObserver`) with graceful fallbacks for iframe-restricted sites, plus mobile app store links.
- **Working Contact Form**: Powered by FormSubmit AJAX (`pandeyshekhar47@gmail.com`) with client-side validation and duplicate-submit protection.

## Local Preview

Run a local HTTP server from the project root:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Contact Form Setup

The form uses [FormSubmit](https://formsubmit.co/) with no exposed API keys:

1. Submit one test message from the live or `http://localhost` site.
2. Open the confirmation email sent to `pandeyshekhar47@gmail.com` and click **Activate Form**.
3. To change the destination email later, update `FORMSUBMIT_ENDPOINT` in `assets/js/main.js`.

## GitHub Pages Deployment

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
