'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const VIEWS = path.join(ROOT, 'views');
const PUBLIC = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(compression());
app.use(express.json({ limit: '10kb' }));

// ---- Pages ---------------------------------------------------------------
// route -> view file in /views
const PAGES = {
  '/': 'home',
  '/courses': 'courses',
  '/franchise': 'franchise',
  '/gallery': 'gallery',
  '/career': 'career',
  '/contact': 'contact',
};

// Read the HTML once at startup (they are static); re-read on each request in dev.
const isDev = process.env.NODE_ENV !== 'production';
const cache = {};
function loadView(name) {
  if (!isDev && cache[name]) return cache[name];
  const html = fs.readFileSync(path.join(VIEWS, `${name}.html`), 'utf8');
  cache[name] = html;
  return html;
}

// Static assets (images, css, js)
app.use(
  express.static(PUBLIC, {
    maxAge: isDev ? 0 : '7d',
    index: false,
  })
);

for (const [route, view] of Object.entries(PAGES)) {
  // Match with and without trailing slash (the site's links use "/courses/")
  const paths = route === '/' ? ['/'] : [route, `${route}/`];
  app.get(paths, (req, res) => {
    res.type('html').send(loadView(view));
  });
}

// The original site has an About Us page that was not part of the archive.
// Until you add views/about-us.html, send visitors to the home page.
app.get(['/about-us', '/about-us/'], (req, res) => {
  const file = path.join(VIEWS, 'about-us.html');
  if (fs.existsSync(file)) return res.type('html').send(fs.readFileSync(file, 'utf8'));
  res.redirect(302, '/');
});

// ---- Contact form API ----------------------------------------------------
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many requests. Please try again later.' },
});

app.post('/api/contact', contactLimiter, (req, res) => {
  const clean = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
  const name = clean(req.body.name, 100);
  const email = clean(req.body.email, 150);
  const phone = clean(req.body.phone, 20);
  const message = clean(req.body.message, 2000);

  const errors = {};
  if (!name) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.';
  if (!/^[+\d][\d\s-]{6,18}$/.test(phone)) errors.phone = 'Please enter a valid mobile number.';
  if (!message) errors.message = 'Please type your message.';
  if (Object.keys(errors).length) return res.status(400).json({ ok: false, errors });

  const entry = { receivedAt: new Date().toISOString(), name, email, phone, message };
  fs.mkdir(DATA_DIR, { recursive: true }, (mkErr) => {
    if (mkErr) {
      console.error('Could not create data dir:', mkErr);
      return res.status(500).json({ ok: false, error: 'Could not save your enquiry.' });
    }
    fs.appendFile(path.join(DATA_DIR, 'enquiries.jsonl'), JSON.stringify(entry) + '\n', (err) => {
      if (err) {
        console.error('Could not save enquiry:', err);
        return res.status(500).json({ ok: false, error: 'Could not save your enquiry.' });
      }
      console.log(`New enquiry from ${name} <${email}>`);
      res.json({ ok: true, message: 'Thank you! We will contact you shortly.' });
    });
  });
});

app.get('/healthz', (req, res) => res.json({ ok: true }));

// ---- 404 + error handling ------------------------------------------------
app.use((req, res) => {
  res.status(404).type('html').send(
    '<!doctype html><meta charset="utf-8"><title>Page not found | Spantech</title>' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<body style="font-family:system-ui,sans-serif;text-align:center;padding:4rem 1rem">' +
      '<h1>404</h1><p>Sorry, that page could not be found.</p><p><a href="/">Back to home</a></p></body>'
  );
});

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.parse.failed') return res.status(400).json({ ok: false, error: 'Invalid JSON.' });
  console.error(err);
  res.status(500).json({ ok: false, error: 'Server error.' });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Spantech site running at http://localhost:${PORT}`));
}

module.exports = app;
