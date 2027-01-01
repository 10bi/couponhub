# CouponHub

A static coupon and deals website built with HTML, CSS and vanilla JavaScript. Content is stored in JSON files in this GitHub repository. No database, PHP, Node.js or build step is required.

## Pages
- `index.html` — homepage with offers, brands and categories
- `coupons.html` — coupon directory
- `brands.html` — brand directory
- `brand.html` — brand-specific offers
- `admin.html` — GitHub-backed content dashboard

## Content files
- `data/coupons.json`
- `data/brands.json`
- `data/categories.json`
- Brand logos: `assets/images/brands/`

## Dashboard connection
Open `admin.html`, then connect a GitHub fine-grained personal access token scoped to `10bi/couponhub` with **Contents: Read and write** permission. The token is held in page memory only and is not saved to localStorage or committed to the repository. Use the dashboard only on a trusted device.

## Hosting
Enable GitHub Pages in Settings → Pages and select the `main` branch and root folder. The site can also run on any static host.

## Notes
- Expired and inactive coupons are hidden from public listings.
- Sample offers are placeholders; replace them with verified offers before launch.
