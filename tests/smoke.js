// Headless smoke test: node tests/smoke.js   (needs `playwright` + chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
let failures = 0;
const check = (name, ok, info) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  -> ' + JSON.stringify(info))); if (!ok) failures++; };

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('requestfailed', r => errs.push('requestfailed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) errs.push(r.status() + ' ' + r.url()); });
  await page.goto(base + '/index.html');
  await page.waitForTimeout(2000);
  check('page loads with no errors', errs.length === 0, errs);

  const r = await page.evaluate(async () => {
    const out = {};
    // every inline handler must resolve to a global function
    const names = new Set();
    document.querySelectorAll('*').forEach(el => [...el.attributes].forEach(a => {
      if (/^on/.test(a.name)) for (const m of a.value.matchAll(/(?:^|[;\s{(!])([A-Za-z_$][\w$]*)\s*\(/g)) names.add(m[1]);
    }));
    const skip = new Set(['if', 'function', 'return', 'alert', 'confirm', 'setTimeout', 'parseInt', 'parseFloat', 'Number', 'String', 'catch']);
    out.missingHandlers = [...names].filter(n => !skip.has(n) && typeof window[n] !== 'function');
    out.noChild = document.getElementById('todayGlanceGrid').innerHTML.includes('empty-hint');
    out.selectText = document.getElementById('childSelect').textContent.trim();
    document.getElementById('moreMenuBtn').click();
    out.menuOpen = document.getElementById('moreMenu').classList.contains('open');
    document.body.click();
    out.menuClosed = !document.getElementById('moreMenu').classList.contains('open');
    out.esc = escapeHTML('<b a="1">');
    out.neut = neutralizeImportedHtml({ a: '<x>' }).a;
    out.vaxPriv = decorateVaccineName('Penta-3 + Influenza-1 (ရာသီတုပ်ကွေး)').includes('vac-private');
    out.vaxPlain = !decorateVaccineName('Penta-3 + OPV-3').includes('vac-private');
    // widget deep link: same tap must log once
    store.children = [{ id: 'c1', name: 'Baby', gender: 'boy', dob: '2026-10-01', dailyLogs: [], vaccinesDone: {}, growth: [] }];
    store.activeChildId = 'c1';
    handleWidgetQuickLogDeepLink('https://localhost/?quicklog=feed&t=1');
    handleWidgetQuickLogDeepLink('https://localhost/?quicklog=feed&t=1');
    handleWidgetQuickLogDeepLink('https://localhost/?quicklog=pee&t=2');
    out.logTypes = store.children[0].dailyLogs.map(l => l.type + '|' + (l.detail.includes('ဆီး') ? 'wet' : '-'));
    out.widgetText = buildWidgetStatusText();
    // PIN salt + lockout + unlock
    pinSetupMode = true; pinEntryBuffer = '';
    for (const d of '1234') pressPinKey(d);
    await new Promise(r => setTimeout(r, 400));
    out.salt = !!store.settings.pinSalt;
    pinSetupMode = false; pinEntryBuffer = '';
    for (let i = 0; i < 5; i++) { for (const d of '9999') pressPinKey(d); await new Promise(r => setTimeout(r, 300)); }
    out.locked = store.settings.pinLockUntil > Date.now();
    store.settings.pinLockUntil = 0; pinEntryBuffer = '';
    for (const d of '1234') pressPinKey(d);
    await new Promise(r => setTimeout(r, 400));
    out.unlocked = document.getElementById('pinLockOverlay').style.display === 'none';
    // --- One-Tap quick log end-to-end (real buttons, real renderers) ---
    store.children = []; store.activeChildId = null; saveStore();
    openChildModal(false);
    document.getElementById('cName').value = 'မောင်သုတ';
    document.getElementById('cDob').value = '2026-09-01';
    saveChild();
    await new Promise(r => setTimeout(r, 300));
    const tap = async (k) => { window.__lastQuickLog = null; document.querySelector(`button[onclick="quickLogPreset('${k}')"]`).click(); await new Promise(r => setTimeout(r, 100)); };
    await tap('feed'); await tap('pee'); await tap('poop'); await tap('pee'); await tap('sleep');
    out.sleepBadge = document.getElementById('activeSleepBadgeBox').textContent.trim().length > 0;
    getActiveChild().activeSleepStartMs -= 90 * 60000;
    await tap('wake');
    document.querySelector(`button[onclick="quickLogPreset('feed')"]`).click();   // second tap within 2s -> blocked
    document.querySelector(`button[onclick="quickLogPreset('feed')"]`).click();
    const g = [...document.querySelectorAll('.glance-item')].map(e => e.textContent.replace(/\s+/g, ' '));
    out.glance = g.join(' | ');
    out.sleepBadgeGone = document.getElementById('activeSleepBadgeBox').textContent.trim().length === 0;
    out.widgetText2 = buildWidgetStatusText();
    handleWidgetQuickLogDeepLink('https://localhost/?quicklog=sleep&t=10');   // widget sleep -> starts timer
    out.widgetSleepStarts = !!getActiveChild().activeSleepStartMs;
    handleWidgetQuickLogDeepLink('https://localhost/?quicklog=poop&t=11');
    out.glance2 = [...document.querySelectorAll('.glance-item')][2].textContent.replace(/\s+/g, ' ');
    // reminder health (browser path)
    await renderReminderHealth();
    out.rhBrowser = document.getElementById('reminderHealthBody').textContent.includes('Android APK');
    return out;
  });
  check('all inline handlers exist', r.missingHandlers.length === 0, r.missingHandlers);
  check('empty-state hints shown without a child', r.noChild);
  check('child select placeholder text', r.selectText.includes('ကလေးအချက်အလက် ထည့်မည်'), r.selectText);
  check('more menu opens and closes', r.menuOpen && r.menuClosed);
  check('escapeHTML', r.esc === '&lt;b a=&quot;1&quot;&gt;', r.esc);
  check('backup neutralizer', !/[<>]/.test(r.neut), r.neut);
  check('private vaccines tagged', r.vaxPriv && r.vaxPlain);
  check('widget quick-log dedupe', JSON.stringify(r.logTypes) === JSON.stringify(['ဆီး/ဝမ်း|wet', 'မိခင်နို့တိုက်|-']), r.logTypes);
  check('widget status text', r.widgetText.includes('Baby') && /🤱 \d\d:\d\d/.test(r.widgetText), r.widgetText);
  check('PIN salt, lockout, unlock', r.salt && r.locked && r.unlocked, r);
  check('quick log: counts (2 feeds, 1h30 sleep, 3 diapers)', r.glance.includes('2 ကြိမ်') && r.glance.includes('1နာရီ 30မိနစ်') && r.glance.includes('ဆီး 2') && r.glance.includes('ဝမ်း 1'), r.glance);
  check('quick log: double tap blocked, sleep badge shows/clears', r.sleepBadge && r.sleepBadgeGone);
  check('widget status distinguishes pee / poop / sleep', /💧 \d\d:\d\d {2}💩 \d\d:\d\d {2}😴 \d\d:\d\d/.test(r.widgetText2), r.widgetText2);
  check('widget taps count like in-app taps', r.widgetSleepStarts && r.glance2.includes('ဝမ်း 2'), [r.widgetSleepStarts, r.glance2]);
  check('reminder health (browser)', r.rhBrowser);
  check('no errors after interactions', errs.length === 0, errs);
  await browser.close(); server.close();
  console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
  process.exit(failures ? 1 : 0);
})();
