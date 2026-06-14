# prospect-templates

Mustache HTML templates for the NestPro demo-site system.

## What this is

This repo holds one full HTML document per template. A separate app (`my-api-map`) fetches a template by ID from a pinned git ref and fills it with lead data and AI-generated copy at generate time.

## Catalog

`manifest.json` is the catalog. Each entry has an `id`, `name`, `industry`, `description`, `preview`, and a `requires` array listing the minimum fields that must be present in the lead data.

## Template location

`templates/<id>/index.html` is one complete, standalone HTML document per template. There is no build step — the file is rendered as-is by Mustache.

## Render context

Templates are filled with a merged context object containing:

- **Lead data fields**: `business_name`, `industry`, `city`, `state`, `business_phone`, `business_address`, `brand_color`, `google_rating`, `review_count`, `services`, `service_area`, `top_reviews`, `hours`
- **AI copy fields**: `headline`, `subhead`, `about`, `serviceBlurbs`, `ctaCopy`, `meta_title`, `meta_description`

All of the above are available during render. Templates must not leave any `{{ }}` tokens unresolved.

Placeholders fall into two groups — **lead input** (business_name, industry, city, state, business_phone, services, service_area, top_reviews, google_rating, review_count, logo_url, brand_color, hours) and **AI-generated copy** merged in at render time (headline, subhead, about, serviceBlurbs, ctaCopy, seoTitle, seoDescription, meta_title, meta_description). `manifest.requires` lists only the lead-input fields that must be supplied.

## Reserved hook comments

Every template must include the following HTML comment placeholders in the output, so the serving app can inject dynamic features without re-rendering:

```
<!-- CHAT_WIDGET -->
<!-- VOICE_CTA -->
<!-- TRACKING -->
<!-- EXPIRY -->
```

## Validation

```bash
npm install
npm run validate
```

`scripts/validate.mjs` renders every template listed in `manifest.json` against `scripts/sample-lead.json`, checks for leftover `{{ }}` tokens, confirms `business_name` appears in the output, and verifies all four reserved hooks are present. It also flags any template directory not listed in the manifest.

## How to add a template

1. Create `templates/<your-id>/index.html` — a full HTML document using Mustache syntax.
2. Add an entry to `manifest.json` with `id`, `name`, `industry`, `description`, `preview`, and `requires`.
3. Run `npm run validate` — it must exit 0 before you commit.
4. Optionally add a `templates/<your-id>/preview.png` screenshot.
