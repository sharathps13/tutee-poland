#!/usr/bin/env node
/* Writes the static HTML copies of content that the page's JavaScript otherwise builds,
 * so search engines and visitors without JavaScript see it too. The data files stay the
 * single source of truth: after editing assets/js/services-data.js or
 * assets/js/universities-data.js, run
 *
 *     node scripts/build-static.js
 *
 * from the repo root. It rewrites only what sits between these markers:
 *
 *   index.html         <!-- static:services -->   the nine services, one copy each, in the
 *                                                  dial's panel (initServices() switches them)
 *   universities.html  <!-- static:uni-cards -->  the directory's first page of cards, exactly
 *                                                  as initDirectory() renders it, so nothing
 *                                                  flashes or moves when the script takes over
 *                      <!-- static:uni-index --> every institution A–Z: Polish name, English
 *                                                  name (QS-ranked ones only: the data holds a
 *                                                  real English name only for those), city and
 *                                                  type
 *
 * The markup here mirrors svcCopy() and card() in assets/js/main.js; change them together.
 * Not part of the site (netlify.toml answers 404 for /scripts/*). */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'assets/js/services-data.js'));
require(path.join(ROOT, 'assets/js/universities-data.js'));
const SERVICES = window.PL_SERVICES;
const UNIS = window.PL_UNIVERSITIES;

// the same escaping as esc() in main.js
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paragraphs = (desc) => String(desc || '').split(/\n{2,}/).map((p) => '<p>' + esc(p) + '</p>').join('');

/* ---------------------------------------------------------------- services */
// mirrors svcCopy() in main.js
const svcCopy = (s, on) => '<div class="dial-copy' + (on ? ' on' : '') + '" data-svc-copy>'
  + '<p class="dial-tag">' + (s.badge ? '<span class="dial-badge">' + esc(s.badge) + '</span>' : '') + esc(s.tagline) + '</p><h3>' + esc(s.title) + '</h3>'
  + '<div class="dial-body">' + paragraphs(s.desc) + '</div></div>';

/* --------------------------------------------------------------- directory */
const englishName = (u) => { const e = String(u.alt || '').split(',')[0].trim(); return e && e !== u.name ? e : ''; };
const PAGE = 24;   // initDirectory()'s first page
// mirrors card() in main.js, for a card that is not selected
function card(u, i) {
  const en = englishName(u);
  const fields = String(u.programs || '').split(',').map((s) => s.trim()).filter(Boolean);
  return '<article class="u-card' + (u.ranked ? ' ranked' : '') + '" style="--i:' + i + '" data-name="' + esc(u.name) + '" tabindex="0" aria-haspopup="dialog">'
    + '<div class="top"><div class="rank">' + (u.ranked ? '#' + u.rank : '—') + '<small>' + (u.ranked ? 'in Poland' : 'Unranked') + '</small></div>'
    + '<span class="type' + (u.type === 'Research University' ? ' res' : '') + '">' + esc(u.type) + '</span></div>'
    + '<h3>' + esc(u.name) + '</h3>'
    + (en ? '<p class="en">' + esc(en) + '</p>' : '')
    + '<div class="loc"><svg viewBox="0 0 24 24"><use href="#i-pin"/></svg>' + esc(u.location) + '</div>'
    + '<div class="tags">' + fields.slice(0, 2).map((f) => '<span>' + esc(f) + '</span>').join('')
    + (fields.length > 2 ? '<span class="more">+' + (fields.length - 2) + '</span>' : '') + '</div>'
    + '<div class="foot"><div class="progs"><b>' + esc(u.programmes) + '</b>programmes</div>'
    + '<div class="acts"><button type="button" class="sel-btn" data-uni-select aria-pressed="false" aria-label="Select ' + esc(en || u.name) + '"><span class="tick"></span>Select</button></div></div>'
    + '</article>';
}
function firstPage() {
  // the default sort: QS-ranked by rank, then everything else in data order
  const list = UNIS.slice().sort((a, b) => (a.ranked ? a.rank : 1e4) - (b.ranked ? b.rank : 1e4));
  return list.slice(0, PAGE).map(card).join('\n');
}
function indexList() {
  const list = UNIS.slice().sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  return list.map((u) => '<li><b>' + esc(u.name) + '</b>'
    + (u.ranked && englishName(u) ? ' <span class="en">(' + esc(englishName(u)) + ')</span>' : '')
    + '<small>' + esc(u.location) + ' · ' + esc(u.type) + '</small></li>').join('\n');
}

/* ------------------------------------------------------------------ write */
function fill(file, name, html) {
  const p = path.join(ROOT, file);
  const src = fs.readFileSync(p, 'utf8');
  const nl = src.includes('\r\n') ? '\r\n' : '\n';
  const re = new RegExp('(<!-- static:' + name + ' -->)[\\s\\S]*?(<!-- /static:' + name + ' -->)');
  if (!re.test(src)) throw new Error(file + ': markers for ' + name + ' not found');
  const out = src.replace(re, (m, a, b) => a + nl + html.replace(/\n/g, nl) + nl + b);
  fs.writeFileSync(p, out);
  console.log(file + ': ' + name + ' written');
}

fill('index.html', 'services', SERVICES.map((s, i) => svcCopy(s, i === 0)).join('\n'));
fill('universities.html', 'uni-cards', firstPage());
fill('universities.html', 'uni-index', indexList());
console.log(SERVICES.length + ' services, ' + Math.min(PAGE, UNIS.length) + ' cards, ' + UNIS.length + ' institutions in the A–Z list');
