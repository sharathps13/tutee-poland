/**
 * Writes the UAE page, uae.html (served at /uae), from the India page, index.html.
 *
 *   node scripts/build-uae.mjs            write uae.html
 *   node scripts/build-uae.mjs --check    only say whether uae.html is up to date (exit code 1 if not)
 *
 * index.html stays the one page to edit. Everything the UAE page says differently is in the list below:
 * find -> replace. Each "find" must appear exactly as many times as stated, so if the India wording changes this
 * script stops and names the line to update, and the two pages cannot drift apart.
 *
 * Run it after any edit to index.html, and after scripts/build-static.js. Zero dependencies; Node 18+.
 *
 * Visa facts: https://www.gov.pl/web/uae/d-type-national-visa (Polish Embassy in Abu Dhabi, checked December 2026).
 * There is no VFS visa centre for Poland in the UAE copy: residents lodge the file at the embassy themselves.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const SITE = 'https://polandtutee.netlify.app';

let page = read('index.html');

/** Replace a text that must occur exactly n times. */
function swap(find, put, n = 1) {
  const found = page.split(find).length - 1;
  if (found !== n) throw new Error(`index.html: expected ${n} of this text, found ${found}. Update scripts/build-uae.mjs.\n  ${find.slice(0, 200)}`);
  page = page.split(find).join(put);
}

/* ---------------------------------------------------------------- the page */
swap('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Generated from index.html by scripts/build-uae.mjs: edit index.html or that script, not this file. -->\n');
swap('<html lang="en-IN" class="cv-boot" data-region="in">', '<html lang="en-AE" class="cv-boot" data-region="ae">');
swap('Study in Poland for Indian Students | Tutee Connect', 'Study in Poland for UAE Students | Tutee Connect', 2);
swap(`<link rel="canonical" href="${SITE}/">`, `<link rel="canonical" href="${SITE}/uae">`);
swap(`<meta property="og:url" content="${SITE}/">`, `<meta property="og:url" content="${SITE}/uae">`);
swap(`"@id": "${SITE}/#faq"`, `"@id": "${SITE}/uae#faq"`);

/* ---------------------------------------------------------------- links to the home page, and between the two */
swap('<a class="brand" href="./" ', '<a class="brand" href="/uae" ');
swap('<a class="on" href="./" aria-current="page"', '<a class="on" href="/uae" aria-current="page"');
page = page.replaceAll('href="./#', 'href="#');
swap('<p class="menu-region">In the UAE? <a href="/uae" data-set-region="ae">See our UAE page</a></p>', '<p class="menu-region">Not in the UAE? <a href="/" data-set-region="in">See our India page</a></p>');

/* ---------------------------------------------------------------- hero, how it works */
swap('Study in Poland from India <i', 'Study in Poland from the UAE <i');
swap('From your free first call in India to your first weeks', 'From your free first call in the UAE to your first weeks');
swap('<p class="how-phase">In India</p>', '<p class="how-phase">In the UAE</p>');
swap('then lodge your file at a Visa Application Centre in India.', 'then lodge your file in person at the Polish Embassy in Abu Dhabi, with a valid Emirates ID.');
swap('from our Chennai office.', 'from our Dubai office.');
swap('transcripts and apostilled certificates', 'transcripts and legalised or apostilled certificates', 2);

/* ---------------------------------------------------------------- funding */
swap('some are closed to Indian applicants', 'some are closed to UAE-based applicants');
swap('We work with partner lenders, from national banks to private finance companies, and help you apply for an education loan.',
  'We work with partner lenders, from national banks to private finance companies, check which of them can serve you while you live in the UAE, and help you apply for an education loan.');
swap('visa fees (the national D-type visa fee plus VFS charges)', 'the national D-type visa fee');
swap('a personal budget in INR&mdash;free', 'a personal budget in AED&mdash;free');

/* ---------------------------------------------------------------- pathway */
swap('the usual time for a national visa decision, per the Polish Embassy in New Delhi', 'the usual time for a national visa decision, per the Polish Embassy in Abu Dhabi');

/* ---------------------------------------------------------------- FAQ: in the list and, word for word the same, in the structured data */
swap('These can cover your tuition, accommodation and living expenses with competitive interest rates.',
  'These can cover your tuition, accommodation and living expenses with competitive interest rates. Your Dubai counsellor checks which of them can serve you while you live in the UAE.', 2);
swap('the Polish Embassy in New Delhi says a national visa is normally issued or refused within 15 days of the application',
  'the Polish Embassy in Abu Dhabi says a national visa is normally issued or refused within 15 days of the application', 2);
swap('How do I apply for a Poland student visa from India?', 'How do I apply for a Poland student visa from the UAE?', 2);
swap("Indian applicants apply for a national D-type study visa via consular booking and VFS submission, with MEA-apostilled academic documents, proof of funds, and insurance. First-cycle and long-cycle applicants holding non-EU/OECD/EFTA school certificates (other than IB) also require written academic-recognition confirmation from Poland's national agency. Tutee Connect prepares this step and checks your complete file before submission.",
  'If you live in any of the seven emirates, you apply in person at the Consular Section of the Polish Embassy in Abu Dhabi, after booking an appointment in the e-Konsulat system, and you must be a UAE resident with a valid Emirates ID. For a study visa the embassy lists an admission letter from the university, a language certificate at B2 level or higher and, for some applicants since 1 July 2025, written information from NAWA. The embassy says it does not work with intermediaries, so you lodge the application yourself; our Dubai office can help you prepare the file before your appointment.', 2);
swap('The national D-type study visa has its own fee, plus VFS charges.', 'The national D-type study visa has its own fee, paid to the embassy.', 2);
swap('personalised INR budget', 'personalised AED budget', 2);
swap('Can I study MBBS (medicine) in Poland as an Indian student?', 'Can I study medicine (MBBS) in Poland as a student from the UAE?', 2);
swap('planning against Indian licensing regulations (including', 'planning against the licensing rules of the country where you want to practise (including', 2);

/* ---------------------------------------------------------------- phone numbers and office (the footer has a row for each region) */
{
  const foot = page.indexOf('<footer class="tcf"'), end = page.indexOf('</footer>');
  const kept = page.slice(foot, end);
  page = page.slice(0, foot) + '<!--FOOTER-->' + page.slice(end);
  swap('https://wa.me/917358364959', 'https://wa.me/971553799068', 3);
  swap('<a href="tel:+917358364959">', '<a href="tel:+971553799068">');
swap('<a class="fab call" href="tel:+917358364959"', '<a class="fab call" href="tel:+971553799068"');
  swap('+91 73583 64959', '+971 55 379 9068');
  swap('specialist in Chennai builds', 'specialist in Dubai builds');
  swap('<b>Chennai</b> 1st Floor, ALA Corner Complex, Virugambakkam - 600092', '<b>Dubai</b> Tutee Connect LLC FZ, Meydan Grandstand, Dubai, UAE');
  swap('reply from our Chennai team', 'reply from our Dubai team');
  swap('<!--FOOTER-->', kept);
}

/* ---------------------------------------------------------------- the enquiry form: +971 and the UAE first */
swap('<option value="+971">AE (+971)</option>', '<option value="+971" selected>AE (+971)</option>');
swap('<option value="+91" selected>IN (+91)</option>', '<option value="+91">IN (+91)</option>');
{
  const india = '      <label><input type="radio" name="state" value="India" required><span>India</span></label>\n';
  const uae = '      <label><input type="radio" name="state" value="UAE" required><span>UAE</span></label>\n';
  swap(india + uae, uae + india);
}

/* ---------------------------------------------------------------- nothing that belongs to the India page may be left */
{
  const plain = (s) => s.replace(/<!--.*?-->/gs, '');
  const body = plain(page.slice(page.indexOf('<body'), page.indexOf('<footer class="tcf"')))
    .replace('See our India page', '').replace('value="India" required><span>India</span>', '');
  const faq = page.slice(page.indexOf('/uae#faq'), page.indexOf('</script>', page.indexOf('/uae#faq')));
  const after = plain(page.slice(page.indexOf('</footer>')));
  const left = (body + faq + after).match(/Chennai|\bINR\b|7358364959|73583 64959|New Delhi|\bVFS\b|\bMEA\b|Visa Application Centre|\bIndian?\b/g);
  if (left) throw new Error('uae.html would still say: ' + [...new Set(left)].join(', '));
}

const old = existsSync(join(ROOT, 'uae.html')) ? read('uae.html') : '';
if (process.argv.includes('--check')) {
  if (old !== page) { console.error('uae.html is out of date: run node scripts/build-uae.mjs'); process.exit(1); }
  console.log('uae.html is up to date');
} else {
  writeFileSync(join(ROOT, 'uae.html'), page);
  console.log(old === page ? 'uae.html unchanged' : 'uae.html written');
}
