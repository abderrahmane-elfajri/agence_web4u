# Agence Web4U website

Static multilingual marketing website. English pages live at the site root; French and Arabic pages live under `/fr` and `/ar`.

## Development

1. Install dependencies with `npm install`.
2. Run `npm run build` to recreate `dist` and minified assets.
3. Run `npm run dev` and open the displayed HTTP address to preview and test forms.
4. Run `npm run check` to validate internal links and landmarks.

Edit source files outside `dist`. The `dist` directory is generated and should not be edited manually.

## Production

- Upload only the generated `dist` directory.
- Apache hosting uses `.htaccess`; Netlify and compatible static hosts use `_headers`.
- Confirm HTTPS and the canonical `agenceweb4u.com` hostname after deployment.
- Submit `https://agenceweb4u.com/sitemap.xml` to search engines.
- FormSubmit must be activated for `agenceweb4u@gmail.com` from the confirmation email before contact forms can deliver leads.

## Content that must remain factual

Do not add client names, testimonials, portfolio results, certifications, or analytics IDs without verified source information and permission. Update the privacy policy before adding analytics, advertising pixels, or new personal-data processors.
