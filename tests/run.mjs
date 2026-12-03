// Automated checks for the Liquid Email Builder.
// Serves the site locally, opens it in headless Chromium, runs the built-in self-test
// (Menu → Run self-test) plus a few interface checks, and fails if anything breaks.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(root, p));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise(r => server.listen(0, r));
const url = `http://127.0.0.1:${server.address().port}/`;

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const browser = await chromium.launch(launch);
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('requestfailed', r => { if (!r.url().startsWith(url)) errors.push('External request: ' + r.url()); });
page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) errors.push('External request: ' + r.url()); });

let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? '✓' : '✕'} ${name}${!ok && detail ? '\n    ' + detail : ''}`); if (!ok) failed++; };

await page.goto(url);
await page.waitForFunction(() => window.__leb);
await page.waitForTimeout(800);

// Built-in self-test
const results = await page.evaluate(() => window.__leb.selfTest());
for (const r of results) {
  if (r.pass === null) { console.log(`– ${r.name} (skipped)`); continue; }
  check(`${r.group}: ${r.name}`, r.pass, String(r.detail).replace(/<[^>]+>/g, ' '));
}
check('Self-test ran the live-template comparisons', results.some(r => r.group === 'Live templates' && r.pass === true));

// Interface checks
await page.locator('.cv').first().click();
check('Clicking a block opens it in the editing panel', await page.locator('#insp .insp-head input').count() === 1);
// the self-test redraws the page when it finishes, so let it settle before dragging
await page.waitForTimeout(600);
const before = await page.locator('.cv').count();
let added = false;
for (let attempt = 0; attempt < 3 && !added; attempt++) {
  await page.locator('.tile:has-text("Highlight")').dragTo(page.locator('.cv').nth(1), { targetPosition: { x: 200, y: 4 } });
  await page.waitForTimeout(400);
  added = (await page.locator('.cv').count()) > before;
}
check('Dragging a block into the email adds it', added);
// Text editor undo / redo
await page.locator('.tile:has-text("Text")').first().click();
await page.waitForTimeout(300);
const ta = page.locator('#insp textarea').first();
await ta.click(); await page.keyboard.type('Hello world');
await page.keyboard.down('Shift'); for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft'); await page.keyboard.up('Shift');
await page.locator('#insp .toolbar button[title="Bold"]').click();
const afterBold = await ta.inputValue();
await page.locator('#insp .toolbar button[aria-label="Undo"]').click();
const afterUndo = await ta.inputValue();
await page.locator('#insp .toolbar button[aria-label="Redo"]').click();
const afterRedo = await ta.inputValue();
await page.waitForTimeout(400);
const canvasBold = await page.locator('.cv.sel strong').count();
check('Text editor: Bold, then Undo and Redo, work', afterBold === 'Hello **world**' && afterUndo === 'Hello world' && afterRedo === 'Hello **world**', JSON.stringify({ afterBold, afterUndo, afterRedo }));
check('Text editor: email preview follows Undo/Redo', canvasBold === 1);
await page.keyboard.press('Control+Z');
check('Text editor: Ctrl+Z undoes a toolbar change', (await ta.inputValue()) === 'Hello world');

// Sequences
await page.evaluate(() => document.querySelectorAll('.drawer').forEach(d => d.classList.remove('open')));
await page.locator('button:has-text("Start a sequence")').click();
await page.keyboard.press('Escape');
const firstName = await page.inputValue('#emailName');
await page.locator('.stab.add').click();
await page.locator('#seqPop button:has-text("Blank email")').click();
await page.waitForTimeout(300);
await page.fill('#emailName', 'Second email');
await page.waitForTimeout(300);
await page.locator('.stab').nth(0).click();
await page.waitForTimeout(300);
check('Sequence: adding an email keeps the first one, and tabs switch between them', (await page.locator('.stab:not(.add)').count()) === 2 && (await page.inputValue('#emailName')) === firstName);
await page.locator('#copyCode').click();
await page.waitForTimeout(400);
check('Sequence: Copy for Gecko marks the tab', ['✓', String(await page.evaluate(() => 0))].includes(await page.locator('.stab.on .st').innerText()) || /^\d+$/.test(await page.locator('.stab.on .st').innerText()));
await page.locator('.stab').nth(1).click();
await page.waitForTimeout(300);
check('Sequence: second email kept its name', (await page.inputValue('#emailName')) === 'Second email');

// Preview text: always goes to the top, and only once
await page.locator('.rail .tile:has-text("Preview text")').click();
await page.waitForTimeout(300);
await page.locator('.rail .tile:has-text("Preview text")').click();
await page.waitForTimeout(300);
const pv = await page.evaluate(() => window.__leb.state.blocks.map(b => b.type));
check('Preview text is added at the top of the email, once', pv[0] === 'preview' && pv.filter(t => t === 'preview').length === 1, JSON.stringify(pv));
await page.locator('#insp textarea').first().fill('A short inbox line');
await page.waitForTimeout(400);
check('Preview text shows as an inbox line on the canvas, and is hidden in the code', (await page.locator('#canvas .inbox-line').innerText()).includes('A short inbox line') && (await page.evaluate(() => window.__leb.generate())).includes('mso-hide:all;color:#ffffff;">A short inbox line</div>'));

// Desktop / Phone preview
await page.evaluate(() => { window.__leb.addBlock('twocol'); const b = window.__leb.state.blocks.at(-1); b.content.src = 'https://example.com/a.png'; b.content.alt = 'x'; b.content.text = 'Side text'; });
await page.locator('#deviceSeg button[data-d="desktop"]').click();
await page.waitForTimeout(300);
const deskCol = await page.evaluate(() => getComputedStyle(document.querySelector('#canvas .stack-col')).display);
await page.locator('#deviceSeg button[data-d="phone"]').click();
await page.waitForTimeout(300);
const phoneCol = await page.evaluate(() => getComputedStyle(document.querySelector('#canvas .stack-col')).display);
const phoneW = await page.evaluate(() => document.querySelector('#paper').getBoundingClientRect().width);
check('Phone view: narrow, and image + text rows stack', deskCol === 'table-cell' && phoneCol === 'block' && phoneW < 420, JSON.stringify({ deskCol, phoneCol, phoneW }));
await page.locator('#deviceSeg button[data-d="desktop"]').click();
await page.waitForTimeout(200);
check('Desktop view: back to full width', (await page.evaluate(() => document.querySelector('#paper').getBoundingClientRect().width)) > 600);

// Back up and restore
await page.evaluate(() => localStorage.setItem('leb.library', JSON.stringify({ 'Backup test': { saved: 1, data: { name: 'Backup test', level: 'pg', blocks: [{ id: 'x1', type: 'text', label: 'T', mode: 'all', content: { text: 'Backed up' }, split: {} }] } } })));
await page.locator('#btnMenu').click();
const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#menu button[data-m="backup"]').click()]);
const backupPath = await dl.path();
const backup = JSON.parse(await readFile(backupPath, 'utf8'));
check('Back up: the file holds the saved emails and sequences', backup.lebBackup === 1 && backup.library['Backup test'] && Array.isArray(backup.sequences) && backup.sequences.length >= 1);
await page.evaluate(() => localStorage.removeItem('leb.library'));
await page.setInputFiles('#restoreFile', backupPath);
await page.waitForTimeout(400);
check('Restore: saved emails come back', await page.evaluate(() => !!JSON.parse(localStorage.getItem('leb.library') || '{}')['Backup test']));

// A matrix tab with UG and PG courses becomes a UG + PG email (test copy only)
const mixedB64 = await page.evaluate(async () => {
  if (!window.XLSX) await new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'vendor/xlsx.full.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
  const rows = [['Programme', 'Intro copy'], ['Psychology', 'TEST UG psychology copy'], ['Accounting and Finance', 'TEST UG accounting copy'], ['Cyber Law and Ethics MSc', 'TEST PG cyber law copy'], ['Fintech MSc', 'TEST PG fintech copy']];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Email 1');
  return XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
});
await page.evaluate(() => { document.querySelector('#mxLevel').value = 'ug'; });
await page.setInputFiles('#mxFile', { name: 'Mixed test.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from(mixedB64, 'base64') });
await page.waitForFunction(() => !document.querySelector('#mxBody').hidden, null, { timeout: 5000 }).catch(() => {});
const mxLevel = await page.evaluate(() => document.querySelector('#mxLevel').value);
await page.evaluate(() => document.querySelector('#mxGo').click());
await page.waitForTimeout(400);
const mixed = await page.evaluate(() => { const st = window.__leb.state; const b = st.blocks.find(x => x.mode === 'course'); return { level: st.level, targets: b ? b.split.course.variants.flatMap(v => v.targets) : [] }; });
check('Matrix: a tab with UG and PG courses imports as a UG + PG email', mxLevel === 'both' && mixed.level === 'both' && mixed.targets.length === 4 && mixed.targets.some(k => /-msc$/.test(k)) && mixed.targets.some(k => /hons$/.test(k)), JSON.stringify({ mxLevel, mixed }));
await page.evaluate(() => document.querySelectorAll('.modal.open, .modal-back.open').forEach(m => m.classList.remove('open')));

// An "Everyone else" row becomes the fallback, and a tab with only a "PGT" row still imports (test copy only)
const elseB64 = await page.evaluate(() => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Programme', 'Intro copy'], ['Cyber Law and Ethics MSc', 'TEST cyber copy'], ['Fintech MSc', 'TEST fintech copy'], ['Everyone else', 'TEST general copy']]), 'Course');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Audience', 'Intro copy'], ['PGT', 'TEST accommodation copy']]), 'Accommodation');
  return XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
});
// a PG-only tab opened while the import window says UG + PG is switched back to PG
await page.evaluate(() => { document.querySelector('#mxLevel').value = 'both'; });
await page.setInputFiles('#mxFile', { name: 'PG only.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from(elseB64, 'base64') });
await page.waitForTimeout(500);
check('Matrix: a PG-only tab imports as PG even if the email open before was UG + PG', await page.evaluate(() => document.querySelector('#mxLevel').value) === 'pg');
await page.evaluate(() => { document.querySelector('#mxLevel').value = 'pg'; });
await page.setInputFiles('#mxFile', { name: 'Else test.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from(elseB64, 'base64') });
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector('#mxAll').click());
await page.waitForTimeout(600);
const elseRes = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('leb.seqs') || '[]'); const sq = s[s.length - 1]; return sq.emails.map(e => { const em = e.data || e.email || e; const b = em.blocks.find(x => /Intro/i.test(x.label)); return { name: em.name, mode: b && b.mode, fb: b && b.mode !== 'all' ? b.split[b.mode].fallback.content.text : b && b.content.text }; }); });
check('Matrix: an “Everyone else” row is used for everyone else, and a tab with only a “PGT” row still imports', elseRes.length === 2 && elseRes[0].mode === 'course' && elseRes[0].fb === 'TEST general copy' && elseRes[1].mode === 'all' && elseRes[1].fb === 'TEST accommodation copy', JSON.stringify(elseRes));
await page.evaluate(() => document.querySelectorAll('.modal.open, .modal-back.open').forEach(m => m.classList.remove('open')));

const code = await page.evaluate(() => window.__leb.generate());
check('Generated code includes the Gecko email shell', code.includes('class="row-content"') && code.trim().endsWith('</html>'));
const verOk = await page.evaluate(async () => (await (await fetch('version.json')).json()).version === window.__leb.version);
check('version.json matches APP_VERSION (bump both when releasing)', verOk);
check('Team lists file loaded', await page.evaluate(() => fetch('team-lists.json').then(r => r.ok)));
check('No page errors or requests to other servers', errors.length === 0, errors.join('\n    '));

await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
