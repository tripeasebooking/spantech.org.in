# Spantech website – Node.js (Express)

The saved static site (Home, Courses, Franchise, Gallery, Career, Contact) converted to a Node.js app.

## Run
```bash
npm install
npm start          # http://localhost:3000
# PORT=8080 NODE_ENV=production npm start
```

## Structure
```
server.js            Express app: page routes, static assets, /api/contact, 404
views/*.html         The six pages (cleaned, links rewritten to /courses/, /gallery/ ...)
public/assets/       Images, site.css, fonts.css (per-page folders + shared/)
public/js/contact.js Contact form handler (posts to /api/contact)
data/enquiries.jsonl Created automatically; one JSON line per form submission
```

## Notes
- `/about-us/` was not in the archive. It redirects to `/` until you add `views/about-us.html`.
- The original site was a Hostinger builder export; its hydration JS was not saved, so pages are static HTML. Mobile-menu toggles/animations that relied on that JS may need small custom scripts.
- Fonts load from the original CDN (see `public/assets/shared/fonts.css`); the hero video is hot-linked from Pexels.
- To receive enquiries by email, add nodemailer to the `/api/contact` handler.
