# NEXORA Website

Static website for NEXORA HQ.

## Local preview

Open `index.html` in a browser or use a simple server:

```bash
cd website
python3 -m http.server 8080
```

Then visit http://localhost:8080

## Deploy to Cloudflare Pages (free)

1. Push this repository to GitHub (already done).
2. Go to [Cloudflare Pages](https://pages.cloudflare.com/).
3. Create a project → Connect to Git → select `timanovsergey9-crypto/nexora-hq`.
4. Build settings:
   - Framework preset: None
   - Build command: (leave empty)
   - Build output directory: `website`
5. Deploy.

The site will be available at `https://nexora-hq.pages.dev` (or your custom domain).

## Adding products

Edit `products.json` and add objects:

```json
[
  {
    "id": "example",
    "name": "Product Name",
    "description": "Short description.",
    "category": "Digital",
    "status": "Coming soon"
  }
]
```

No fake products are included by default.

## Structure

- `index.html` — main page
- `css/styles.css` — styles
- `js/main.js` — interactivity and product loading
- `products.json` — product catalog data
- `favicon.svg` — icon

All static. No external paid dependencies. No secrets.
