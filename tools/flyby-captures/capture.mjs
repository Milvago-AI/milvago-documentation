// Drives a fresh probe as an administrator would and captures every screen in four languages.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import crypto from 'node:crypto';
const {chromium} = createRequire('/node_modules/')('playwright');

const BASE = process.env.PROBE_URL || 'https://192.0.2.10:8443';
const {WORK, SETUP_TOKEN} = process.env;
const LANGS = process.env.LANGS.split(',');
const phase = process.argv[2];
const secret = `${WORK}/password`;
const USER = process.env.PROBE_USER || 'admin';

const browser = await chromium.launch();
const context = await browser.newContext({ignoreHTTPSErrors: true, colorScheme: 'dark', viewport: {width: 1280, height: 800}, acceptDownloads: true, timezoneId: 'UTC'});
const page = await context.newPage();
page.setDefaultTimeout(15000);

const submit = async () => { await Promise.all([page.waitForLoadState('load'), page.click('main button.primary')]); await page.waitForLoadState('load'); };
async function shot(name, lang, {full = true, clip} = {}) {
  fs.mkdirSync(`/out/${lang}`, {recursive: true});
  await page.mouse.move(0, 0);
  const path = `/out/${lang}/${name}.png`;
  // The menu fills the window only: make the window as tall as the page.
  if (full && !clip) await page.setViewportSize({width: 1280, height: Math.max(800, await page.evaluate(() => document.documentElement.scrollHeight))});
  if (clip) await page.locator(clip).first().screenshot({path}); else await page.screenshot({path});
  await page.setViewportSize({width: 1280, height: 800});
}
// Runs fn once per language on the same page of the product, then comes back to English.
async function each(url, fn) {
  for (const lang of LANGS) { await page.goto(`${BASE}${url}${url.includes('?') ? '&' : '?'}lang=${lang}`); await fn(lang); }
  await page.goto(`${BASE}${url}${url.includes('?') ? '&' : '?'}lang=en`);
}
const error = async () => (await page.locator('.error').allTextContents()).join(' | ').trim();
async function expectError(label) { const e = await error(); if (!e) throw new Error(`no error for: ${label}`); console.log(`refused as expected (${label}): ${e}`); }
async function login() {
  await page.goto(`${BASE}/login?lang=en`);
  await page.fill('[name=username]', USER); await page.fill('[name=password]', fs.readFileSync(secret, 'utf8')); await submit();
  if (page.url().includes('/login')) throw new Error(`sign-in failed: ${await error()}`);
}

const logo = async () => { // fictional partner logo, drawn here so that no real brand is used
  const p = await context.newPage();
  await p.setViewportSize({width: 480, height: 140});
  await p.setContent('<body style="margin:0;background:#fff"><svg width="480" height="140"><circle cx="70" cy="70" r="42" fill="#0F766E"/><text x="135" y="90" font-family="sans-serif" font-weight="700" font-size="56" fill="#134E4A">Example IT</text></svg>');
  await p.screenshot({path: `${WORK}/logo.png`}); await p.close();
};

const phases = {
  async setup() {
    const cert = await browser.newContext({viewport: {width: 1280, height: 800}});
    const warning = await cert.newPage();
    console.log('certificate:', await warning.goto(BASE).then(() => 'accepted', (e) => e.message.split('\n')[0])); await cert.close();
    await logo();
    const password = crypto.randomBytes(18).toString('base64url');
    // Administrator
    await each('/setup', async (lang) => {
      await page.fill('[name=setup_token]', '••••••••••••••••'); await page.fill('[name=username]', USER);
      await page.fill('[name=password]', password); await page.fill('[name=password2]', password); await shot('setup-administrator', lang);
      await submit(); await expectError(`wrong token, ${lang}`); await shot('setup-administrator-error', lang);
    });
    const account = async (token, user, a, b) => { for (const [k, v] of Object.entries({setup_token: token, username: user, password: a, password2: b})) await page.fill(`[name=${k}]`, v); await page.locator('form').evaluateAll((f) => f.forEach((x) => { x.noValidate = true; })); await submit(); };
    for (const [label, user, a, b] of [['short', USER, 'short', 'short'], ['common', USER, 'password1234', 'password1234'], ['same as user', 'administrator1', 'administrator1', 'administrator1'], ['mismatch', USER, password, password + 'x']]) { await account(SETUP_TOKEN, user, a, b); await expectError(label); }
    fs.writeFileSync(secret, password, {mode: 0o600});
    await account(SETUP_TOKEN, USER, password, password);
    // Organization
    await each('/setup', async (lang) => { await page.fill('[name=customer]', 'Example Corp'); await shot('setup-organization', lang); });
    for (const [label, v] of [['201 characters', 'x'.repeat(201)], ['control character', 'a\u202eb']]) { await page.fill('[name=customer]', v); await page.locator('[name=customer]').evaluate((e, x) => { e.removeAttribute('maxlength'); e.value = x; }, v); await submit(); await expectError(label); }
    await page.fill('[name=customer]', 'Example Corp'); await submit();
    // Sanctioned tools
    await each('/setup', async (lang) => { await page.check('[value=copilot]'); await page.check('[value=deepl]'); await shot('setup-tools', lang); });
    await page.check('[value=copilot]'); await page.check('[value=deepl]'); await submit();
    // Network
    const net = async (dns, up, exp, ui) => { for (const [k, v] of Object.entries({dns_servers: dns, upstreams: up, exporters: exp, ui_networks: ui})) await page.fill(`[name=${k}]`, v); };
    const good = ['192.0.2.21\n192.0.2.22\n192.0.2.23', '192.0.2.53', '192.0.2.1\n192.0.2.2', '192.0.2.0/24'];
    await each('/setup', async (lang) => {
      await net(...good); await shot('setup-network', lang);
      await net('192.0.2.53', '192.0.2.53', '', ''); await submit(); await expectError(`loop, ${lang}`); await shot('setup-network-error', lang);
    });
    for (const [label, ...v] of [['not an address', 'dns.example.com', '192.0.2.53', '', ''], ['loopback', '127.0.0.1', '192.0.2.53', '', ''], ['bad CIDR', '192.0.2.21', '192.0.2.53', '', '192.0.2.0/99'], ['lockout', '192.0.2.21', '192.0.2.53', '', '198.51.100.0/24']]) { await net(...v); await submit(); await expectError(label); }
    await net(...good); await submit();
    // Run by
    const fields = async () => { await page.fill('[name=name]', 'Example IT'); await page.fill('[name=contact]', 'contact@example.com'); };
    await each('/setup', async (lang) => {
      await fields(); await page.setInputFiles('[name=logo]', `${WORK}/logo.png`); await shot('setup-run-by', lang);
      await page.check('[value=customer]'); await shot('setup-run-by-customer', lang);
    });
    fs.writeFileSync(`${WORK}/fake.png`, 'plain text, not a picture'); fs.writeFileSync(`${WORK}/big.png`, Buffer.alloc(600 << 10, 1));
    for (const f of ['fake.png', 'big.png']) { await page.check('[value=partner]'); await fields(); await page.setInputFiles('[name=logo]', `${WORK}/${f}`); await submit(); await expectError(f); }
    await page.check('[value=partner]'); await fields(); await page.setInputFiles('[name=logo]', `${WORK}/logo.png`); await submit();
    // Summary
    await each('/setup', (lang) => shot('setup-summary', lang));
    await submit(); console.log('assistant ended at', page.url());
    await each('/', (lang) => shot('overview-empty', lang, {full: false}));
  },

  async dns() {
    await login(); fs.mkdirSync(`${WORK}/dns`, {recursive: true});
    await each('/dns', async (lang) => { await page.fill('[name=probe]', '192.0.2.10'); await page.fill('[name=fallback]', '192.0.2.53'); await shot('dns', lang); });
    for (const format of await page.locator('[name=format] option').evaluateAll((o) => o.map((x) => x.value))) {
      await page.goto(`${BASE}/dns`); await page.fill('[name=probe]', '192.0.2.10'); await page.fill('[name=fallback]', '192.0.2.53'); await page.selectOption('[name=format]', format);
      const [d] = await Promise.all([page.waitForEvent('download'), page.click('main button.primary')]);
      await d.saveAs(`${WORK}/dns/${format}`); console.log('downloaded', d.suggestedFilename());
    }
    await page.goto(`${BASE}/dns`); await page.fill('[name=probe]', '192.0.2.10'); await page.fill('[name=fallback]', '192.0.2.10'); await submit(); await expectError('same address twice');
  },

  async screens() {
    await login();
    await each('/?range=24h', async (lang) => {
      await shot('overview', lang, {full: false}); await shot('overview-services', lang, {clip: '#services'});
      await shot('overview-inputs', lang, {clip: '#inputs'}); await shot('overview-facts', lang, {clip: '.facts'});
    });
    await each('/?range=24h&metric=sent', (lang) => shot('overview-chart-sent', lang, {clip: '#activity'}));
    await each('/tools', (lang) => shot('tools', lang)); await each('/report', (lang) => shot('report', lang)); await each('/network', (lang) => shot('network', lang));
    for (const lang of LANGS) {
      const r = await context.request.get(`${BASE}/report/file?lang=${lang}&format=html&download=0`);
      const file = `${WORK}/report-${lang}.html`; fs.writeFileSync(file, await r.body());
      const pdf = await (await context.request.get(`${BASE}/report/file?lang=${lang}&format=pdf&download=1`)).body();
      if (!pdf.subarray(0, 5).equals(Buffer.from('%PDF-'))) throw new Error('report is not a PDF'); fs.writeFileSync(`${WORK}/report-${lang}.pdf`, pdf);
      const p = await context.newPage(); await p.setViewportSize({width: 1000, height: 1300}); await p.goto(`file://${file}`);
      await p.screenshot({path: `/out/${lang}/report-cover.png`, clip: {x: 0, y: 0, width: 1000, height: 900}}); await p.screenshot({path: `${WORK}/report-${lang}.png`, fullPage: true}); await p.close();
    }
    await page.goto(`${BASE}/lifecycle`);
    if (!await page.locator('form.kept').count()) for (const format of ['pdf', 'html']) { await page.selectOption('main [name=lang]', 'en'); await page.selectOption('[name=format]', format); await submit(); console.log('kept:', (await page.locator('.notice').textContent()).trim()); }
    await each('/lifecycle', (lang) => shot('lifecycle', lang));
    await page.click('.logout button'); await page.waitForLoadState('load');
    await each('/login', (lang) => shot('login', lang));
  },

  async purge() {
    await login();
    await page.goto(`${BASE}/lifecycle`); await submit(); // one kept report, to show that it stays
    const purge = async (password) => { await page.goto(`${BASE}/lifecycle`); await page.check('[name=confirm]'); await page.fill('main [name=password]', password); await page.click('main form[action$=purge] button'); await page.waitForLoadState('load'); };
    await purge('wrong password here'); await expectError('purge with a wrong password');
    await purge(fs.readFileSync(secret, 'utf8')); console.log('purge:', (await page.locator('.notice').textContent()).trim());
    await each('/lifecycle', (lang) => shot('lifecycle-purged', lang));
    await page.goto(`${BASE}/network`); console.log('network page after a purge leads to', page.url());
  },
};
try { await phases[phase](); console.log(`${phase}: ok`); } catch (e) { await page.screenshot({path: `${WORK}/failure.png`, fullPage: true}).catch(() => {}); console.error(e); process.exitCode = 1; } finally { await browser.close(); }
