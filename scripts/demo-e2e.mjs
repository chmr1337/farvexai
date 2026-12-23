// Browser check for the demo. Run the dev server first:
//   npm run build && DEMO_FAKE_AI=1 node scripts/demo-dev-server.cjs &
//   node scripts/demo-e2e.mjs
// Screenshots go to .demo-shots/ (git-ignored).
import { chromium } from 'playwright';
import fs from 'node:fs';
import http from 'node:http';

const BASE = process.env.DEMO_URL || 'http://127.0.0.1:4173';
const PASSCODE = process.env.DEMO_PASSCODE || 'demo-passcode';
const SHOTS = new URL('../.demo-shots/', import.meta.url).pathname;
fs.mkdirSync(SHOTS, { recursive: true });

let failed = 0;
function check(ok, what) {
  console.log(`${ok ? '[PASS]' : '[FAIL]'} ${what}`);
  if (!ok) failed += 1;
}

// every browser context sends its own address, so the 10-sign-ins-an-hour cap per address never stops a run
let contextCount = 0;
async function open(browser, size, lang) {
  contextCount += 1;
  const context = await browser.newContext({ viewport: size, extraHTTPHeaders: { 'x-forwarded-for': `10.77.${Math.floor(contextCount / 250)}.${(contextCount % 250) + 1}` } });
  await context.addInitScript((l) => {
    try { if (!window.localStorage.getItem('farvex_lang')) window.localStorage.setItem('farvex_lang', l); } catch { /* blocked */ }
  }, lang);
  const page = await context.newPage();
  page.on('pageerror', (err) => check(false, `no page error (${err.message})`));
  return { context, page };
}

async function signIn(page, name) {
  await page.goto(`${BASE}/demo`);
  await page.getByLabel(/passcode|democode/i).fill(PASSCODE);
  if (name) await page.getByLabel(/your name|uw naam/i).fill(name);
  await page.locator('button[type=submit]').click();
  await page.locator('.dm-row').first().waitFor();
}

const browser = await chromium.launch();
try {
  // ---- desktop, English
  {
    const { context, page } = await open(browser, { width: 1440, height: 900 }, 'en');

    await page.goto(`${BASE}/demo`);
    await page.locator('.dm-auth').waitFor();
    check((await page.locator('.dm-label').innerText()) === 'Demo company', 'sign-in shows the "Demo company" label');
    await page.screenshot({ path: `${SHOTS}signin-en-desktop.png` });

    await page.getByLabel(/demo passcode/i).fill('wrong-passcode');
    await page.locator('button[type=submit]').click();
    await page.locator('.dm-auth__error').waitFor();
    check(/4 attempts left\./.test(await page.locator('.dm-auth__error').innerText()), 'a wrong passcode shows the attempts left (4 of 5)');

    await page.getByLabel(/demo passcode/i).fill(PASSCODE);
    await page.getByLabel(/your name/i).fill('Marin');
    await page.locator('button[type=submit]').click();
    await page.locator('.dm-row').first().waitFor();

    check((await page.locator('.dm-row').count()) === 5, 'the workflows table shows 5 rows');
    check((await page.locator('.dm-label').innerText()) === 'Demo company', 'the frame shows the "Demo company" label');
    const row = (name) => page.locator('.dm-row', { has: page.locator('b', { hasText: new RegExp(`^${name}$`) }) });
    check((await row('Customs annexes').locator('.ui-chip').innerText()).trim() === 'Asks you', 'Customs annexes shows "Asks you"');
    check((await page.locator('.dm-side .ui-win__nav', { hasText: 'Asks you' }).locator('em').innerText()) === '1', 'the sidebar counts 1 waiting document');
    check((await row('Freight bills').locator('.dm-qty').innerText()) === '1,200', 'Freight bills shows 1,200 a month');
    check((await row('Fuel card statements').locator('.dm-qty').innerText()) === '–', 'Fuel card statements shows a dash');
    check((await row('Fuel card statements').locator('.ui-chip').innerText()).trim() === 'Scoping', 'Fuel card statements is Scoping');
    await page.screenshot({ path: `${SHOTS}workflows-en-desktop.png` });

    // search: "/" focuses, typing filters, Esc clears
    await page.keyboard.press('/');
    check(await page.locator('.dm-search input').evaluate((el) => el === document.activeElement), '"/" focuses the search field');
    await page.keyboard.type('customs');
    check((await page.locator('.dm-row').count()) === 1, 'search filters the table');
    await page.keyboard.press('Escape');
    check((await page.locator('.dm-row').count()) === 5 && (await page.locator('.dm-search input').inputValue()) === '', 'Esc clears the search');

    // a row opens the workflow page
    await row('Freight bills').click();
    check(/#\/workflow\/wf-freight-bills$/.test(page.url()), 'a row opens #/workflow/<id>');
    await page.locator('.dm-doc').first().waitFor();
    check((await page.locator('.dm-wfhead__name').innerText()) === 'Freight bills', 'the workflow page shows its name');
    check(/Scans into SAP S\/4HANA/.test(await page.locator('.dm-wfhead__route').innerText()), 'the workflow page shows its route line');
    check((await page.locator('.dm-drop__notice').innerText()).startsWith('Documents you upload are read by Claude (Anthropic) outside the EU'), 'the upload notice is visible');
    const before = await page.locator('.dm-doc').count();
    check(before >= 2, `the workflow lists its documents (${before})`);
    await page.screenshot({ path: `${SHOTS}workflow-en-desktop.png` });

    // the sample menu: this workflow's samples first, the others name their workflow; Esc closes it
    const trigger = page.getByRole('button', { name: 'Send in a sample' });
    await trigger.click();
    const items = await page.locator('.dm-menu__item small').allInnerTexts();
    check(items.map((x) => x.split(' ')[0]).join(',') === 'FX-9902,BK-3381,FX-9851,TK-815,22-0451', `the menu lists this workflow's samples first (${items.join(' | ')})`);
    check(items[3] === 'TK-815 → Customs annexes', 'a sample from another workflow names its workflow');
    await page.screenshot({ path: `${SHOTS}workflow-en-desktop-menu.png` });
    await page.keyboard.press('Escape');
    check((await page.locator('.dm-menu__list').count()) === 0, 'Esc closes the sample menu');
    check(await trigger.evaluate((el) => el === document.activeElement), 'Esc returns focus to the menu button');
    await trigger.click();
    await page.mouse.click(700, 700);
    check((await page.locator('.dm-menu__list').count()) === 0, 'a click outside closes the sample menu');

    // upload checks run in the browser, with the server's wording
    const file = page.locator('.dm-drop input[type=file]');
    await file.setInputFiles({ name: 'rates.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') });
    await page.locator('.dm-error').waitFor();
    check((await page.locator('.dm-error').innerText()) === 'CSV reading is still being scoped.', 'a CSV upload is refused with the CSV message');
    check((await page.locator('.dm-error').getAttribute('role')) === 'alert', 'the upload error is an alert');
    await file.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
    await page.locator('.dm-error', { hasText: 'Upload a PDF, JPEG' }).waitFor();
    check(/Upload a PDF, JPEG, PNG, WebP or UBL XML file\./.test(await page.locator('.dm-error').innerText()), 'a text file is refused with the type message');
    await file.setInputFiles({ name: 'rates.csv', mimeType: 'application/vnd.ms-excel', buffer: Buffer.from('a,b\n') });
    await page.locator('.dm-error', { hasText: 'CSV reading' }).waitFor();
    check(/CSV reading is still being scoped/.test(await page.locator('.dm-error').innerText()), 'a .csv file with another MIME type is still CSV');
    await file.setInputFiles({ name: 'big.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(3 * 1024 * 1024 + 1) });
    await page.locator('.dm-error', { hasText: 'larger than 3 MB' }).waitFor();
    check((await page.locator('.dm-error').innerText()) === 'That file is larger than 3 MB.', 'a file over 3 MB is refused');

    // a sample, with the answer held back: the controls are disabled and the Reading state shows
    await page.route('**/api/demo', async (route) => {
      if (route.request().method() === 'POST' && /"action":"sample"/.test(route.request().postData() || '')) await new Promise((r) => setTimeout(r, 800));
      await route.continue();
    });
    await trigger.click();
    await page.locator('.dm-menu__item[data-sample="fx-9902"]').click();
    await page.locator('.dm-drop__hint', { hasText: 'Reading… FX-9902' }).waitFor();
    check(await trigger.isDisabled(), 'while a sample is read, the sample button is disabled');
    check(await page.getByRole('button', { name: 'Upload document' }).isDisabled(), 'while a sample is read, the upload button is disabled');
    await page.waitForFunction(() => /#\/doc\/.+/.test(window.location.hash));
    await page.unroute('**/api/demo');
    const docId = decodeURIComponent(page.url().split('#/doc/')[1]);
    check(docId.length > 0 && !/wf-/.test(docId), `a sample lands on its document (${docId})`);
    await page.locator('.dm-thread').waitFor();
    check(/FX-9902/.test(await page.locator('.dm-thread__title').innerText()), 'the new sample opens its document view');

    // back to the workflow: one more document
    await page.goBack();
    await page.locator('.dm-doc').first().waitFor();
    await page.waitForFunction((n) => document.querySelectorAll('.dm-doc').length === n, before + 1);
    check((await page.locator('.dm-doc').count()) === before + 1, 'back on the workflow, one more document is listed');
    const newest = page.locator('.dm-doc').first();
    check(/FX-9902/.test(await newest.innerText()), 'the new document is first and shows its number');
    await newest.click();
    await page.waitForFunction((id) => window.location.hash === `#/doc/${encodeURIComponent(id)}`, docId);
    check(page.url().endsWith(`#/doc/${encodeURIComponent(docId)}`), 'a document row opens #/doc/<id>');
    await page.goBack();
    await page.locator('.dm-doc').first().waitFor();

    // the search box filters this page's documents
    await page.locator('.dm-search input').fill('fx-9851');
    check((await page.locator('.dm-doc').count()) === 1, 'search filters the documents of the workflow');
    await page.locator('.dm-search input').fill('zzz');
    check((await page.locator('.dm-empty').innerText()) === 'Nothing matches “zzz”.', 'a search with no match says so');
    await page.locator('.dm-search input').fill('');

    // the approval limit saves in place; amounts are read as whole euros
    const limit = () => page.getByLabel('Approval limit (EUR)');
    const limitIs = (v) => page.waitForFunction((x) => document.querySelector('.dm-settings input[inputmode=numeric]')?.value === x, v);
    check((await limit().inputValue()) === '€10,000.00', 'the approval limit shows €10,000.00');
    for (const [typed, saved] of [['7500.00', '€7,500.00'], ['€ 5.000,00', '€5,000.00'], ['7.500', '€7,500.00'], ['5000', '€5,000.00']]) {
      await limit().fill(typed);
      await limit().press('Enter');
      await limitIs(saved);
      check((await limit().inputValue()) === saved, `the limit "${typed}" saves as ${saved}`);
    }
    await limit().fill('lots');
    await limit().press('Enter');
    await page.locator('.dm-settings__error').waitFor();
    check((await limit().inputValue()) === '€5,000.00', 'an amount that is not a number keeps the old limit and says so');
    await page.reload();
    await page.locator('.dm-doc').first().waitFor();
    check((await limit().inputValue()) === '€5,000.00', 'the approval limit 5000 is saved after a reload');

    // Esc puts the saved value back; status changes in place
    await limit().fill('1');
    await limit().press('Escape');
    check((await limit().inputValue()) === '€5,000.00', 'Esc cancels an edit');
    const saved = page.waitForResponse((r) => r.url().endsWith('/api/demo') && r.request().method() === 'POST');
    await page.getByLabel('Status').selectOption('paused');
    await saved;
    await page.reload();
    await page.locator('.dm-doc').first().waitFor();
    check((await page.getByLabel('Status').inputValue()) === 'paused', 'a status change is saved');

    // the source format is editable (PDF / Scans / XML / CSV)
    check((await page.getByLabel('Format').locator('option').allInnerTexts()).join(',') === 'PDF,Scans,XML,CSV', 'the Format select offers PDF, Scans, XML and CSV');
    const formatSaved = page.waitForResponse((r) => r.url().endsWith('/api/demo') && r.request().method() === 'POST');
    await page.getByLabel('Format').selectOption('xml');
    await formatSaved;
    check(/XML into SAP S\/4HANA/.test(await page.locator('.dm-wfhead__route').innerText()), 'a format change shows in the route line at once');
    await page.screenshot({ path: `${SHOTS}workflow-settings-en-desktop.png` });
    await page.reload();
    await page.locator('.dm-doc').first().waitFor();
    check((await page.getByLabel('Format').inputValue()) === 'xml', 'a format change is saved');

    // an XML upload takes the real path: file picker, server, new document
    await page.goto(`${BASE}/demo#/workflow/wf-ubl-invoices`);
    await page.locator('.dm-doc').first().waitFor();
    await page.locator('.dm-drop input[type=file]').setInputFiles(new URL('../public/demo/samples/rps-22-0451.xml', import.meta.url).pathname);
    await page.waitForFunction(() => /#\/doc\/.+/.test(window.location.hash));
    check(/^#\/doc\/doc-/.test(await page.evaluate(() => window.location.hash)), 'an XML upload lands on a new #/doc/<id>');
    await page.goBack();
    await page.locator('.dm-doc', { hasText: '22-0451' }).first().waitFor();
    check(true, 'the uploaded UBL invoice is listed on its workflow');
    await page.goto(`${BASE}/demo#/workflows`);
    await page.locator('.dm-row').first().waitFor();

    // new workflow
    await page.getByRole('button', { name: 'New workflow' }).click();
    await page.locator('.dm-newform input[type=text]').fill('Pallet notes');
    await page.locator('.dm-newform select').nth(0).selectOption('xml');
    await page.getByRole('button', { name: 'Add workflow' }).click();
    await page.locator('.dm-row', { hasText: 'Pallet notes' }).waitFor();
    check((await page.locator('.dm-row').count()) === 6, 'a new workflow joins the table');
    const added = page.locator('.dm-row', { hasText: 'Pallet notes' });
    check(/XML into Exact Online/.test(await added.innerText()) && (await added.locator('.ui-chip').innerText()).trim() === 'Scoping', 'the new workflow is XML into Exact Online and Scoping');

    // reset asks first, in the same place; Cancel and Esc close the question, Reset starts over on #/workflows
    await page.getByRole('button', { name: 'Reset demo' }).click();
    check(await page.getByText('Start this demo over? Your changes go.').isVisible(), 'Reset demo asks "Start this demo over? Your changes go."');
    await page.getByRole('button', { name: 'Cancel' }).click();
    check(await page.getByRole('button', { name: 'Reset demo' }).isVisible(), 'Cancel closes the reset question');
    await page.waitForFunction(() => document.activeElement?.textContent === 'Reset demo');
    check(true, 'Cancel returns focus to the Reset demo button');
    await page.getByRole('button', { name: 'Reset demo' }).click();
    await page.keyboard.press('Escape');
    check((await page.getByText('Start this demo over?').count()) === 0, 'Esc closes the reset question');
    await page.waitForFunction(() => document.activeElement?.textContent === 'Reset demo');
    check(true, 'Esc returns focus to the Reset demo button');
    check((await page.locator('.dm-row').count()) === 6, 'closing the question resets nothing');
    await page.goto(`${BASE}/demo#/audit`);
    await page.locator('.dm-auditrow:not(.dm-cols)').first().waitFor();
    await page.getByRole('button', { name: 'Reset demo' }).click();
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await page.waitForFunction(() => window.location.hash === '#/workflows' && document.querySelectorAll('.dm-row').length === 5);
    check(true, 'Reset starts over and returns to #/workflows');

    // a reload keeps the session
    await page.reload();
    await page.locator('.dm-row').first().waitFor();
    check((await page.locator('.dm-row').count()) === 5, 'a reload keeps the session');

    // Dutch
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'NL', exact: true }).click()]);
    await page.locator('.dm-row').first().waitFor();
    check((await page.locator('.dm-label').innerText()) === 'Demo-bedrijf', 'Dutch label "Demo-bedrijf"');
    check((await row('Vrachtbrieven').locator('.dm-qty').innerText()) === '1.200', 'Dutch count 1.200');
    check((await row('Douanebijlagen').locator('.ui-chip').innerText()).trim() === 'Vraagt u', 'Dutch "Vraagt u"');
    await page.screenshot({ path: `${SHOTS}workflows-nl-desktop.png` });

    // session ended: a token the server does not know
    await page.evaluate(() => {
      const s = JSON.parse(window.localStorage.getItem('farvex_demo_session'));
      window.localStorage.setItem('farvex_demo_session', JSON.stringify({ ...s, token: 'abc.def' }));
    });
    await page.reload();
    await page.locator('.dm-auth__ended').waitFor();
    check(/afgelopen/.test(await page.locator('.dm-auth__ended').innerText()), 'a dead session shows the "session ended" line (NL)');

    // the language switch reloads the page: the ended line stays, now in English
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'EN', exact: true }).click()]);
    await page.locator('.dm-auth__ended').waitFor();
    check(/session ended/.test(await page.locator('.dm-auth__ended').innerText()), 'the "session ended" line survives a language switch (EN)');
    await page.screenshot({ path: `${SHOTS}signin-en-ended.png` });

    // a valid token whose workspace is gone (410): sign-in with the line, session cleared
    await signIn(page, 'Marin');
    await page.route('**/api/demo', (r) => r.fulfill({ status: 410, contentType: 'application/json', body: JSON.stringify({ error: 'workspace_expired', message: 'Your demo workspace expired.' }) }));
    await page.reload();
    await page.locator('.dm-auth__ended').waitFor();
    check(/session ended/.test(await page.locator('.dm-auth__ended').innerText()), 'a 410 on load shows the "session ended" line');
    check(((await page.evaluate(() => window.localStorage.getItem('farvex_demo_session'))) || '') === '', 'a 410 clears the stored session');
    await page.unroute('**/api/demo');

    // a stored session past its time shows the line too
    await signIn(page, 'Marin');
    await page.evaluate(() => {
      const s = JSON.parse(window.localStorage.getItem('farvex_demo_session'));
      window.localStorage.setItem('farvex_demo_session', JSON.stringify({ ...s, expiresAt: Date.now() - 1000 }));
    });
    await page.reload();
    await page.locator('.dm-auth__ended').waitFor();
    check(true, 'an expired stored session shows the "session ended" line');
    await context.close();
  }

  // ---- the document view: approve, correct, double click
  {
    const { context, page } = await open(browser, { width: 1440, height: 900 }, 'en');
    await signIn(page, 'Marin');
    const workspace = () =>
      page.evaluate(async () => {
        const s = JSON.parse(window.localStorage.getItem('farvex_demo_session'));
        const r = await fetch('/api/demo', { headers: { Authorization: `Bearer ${s.token}` } });
        return (await r.json()).workspace;
      });
    const sendSample = async (workflow, key) => {
      await page.goto(`${BASE}/demo#/workflow/${workflow}`);
      await page.locator('.dm-doc').first().waitFor();
      await page.getByRole('button', { name: 'Send in a sample' }).click();
      await page.locator(`.dm-menu__item[data-sample="${key}"]`).click();
      await page.locator('.dm-thread').waitFor();
    };

    // TK-802 from the Customs annexes list: over the limit, then approved
    await page.goto(`${BASE}/demo#/workflow/wf-customs`);
    await page.locator('.dm-doc', { hasText: 'TK-802' }).click();
    await page.locator('.dm-thread').waitFor();
    check(/#\/doc\/doc-seed-tk-802$/.test(page.url()), 'TK-802 opens #/doc/doc-seed-tk-802');
    check((await page.locator('.dm-pagebox .ui-doc__title').innerText()).length > 0, 'the page shows the supplier as its title');
    check(/page 1 of \d+/.test(await page.locator('.ui-doc__label').innerText()), 'the page label says "page 1 of N"');
    check((await page.locator('.dm-check.is-failed').filter({ hasText: 'over the approval limit of €10,000.00' }).count()) === 1, 'the thread shows the limit line as a failed check');
    check((await page.locator('.dm-mark--check').count()) >= 1, 'the failed check marks its value on the page');
    check(/Waiting for you: .*approval limit/.test(await page.locator('.dm-outcome').innerText()), 'the outcome says what it waits for');
    check((await page.locator('.dm-pagebox__open').count()) === 0, 'a seeded document has no "Open original" link');
    check((await page.locator('.dm-check.is-skipped').count()) === 1, 'skipped checks are one muted line');
    check(/Not checked here: .+\.$/.test(await page.locator('.dm-check.is-skipped').innerText()), 'the skipped line names what was not checked');
    check((await page.locator('.ui-doc__page').evaluate((el) => el.getBoundingClientRect().width)) >= 380, 'the page column is wide enough at 1440px');
    await page.screenshot({ path: `${SHOTS}document-en-desktop-waiting.png` });
    await page.getByRole('button', { name: 'Approve and book' }).click();
    await page.locator('.dm-outcome[data-stage="booked"]').waitFor();
    const booked = await page.locator('.dm-outcome').innerText();
    check(/^Booked in .+, journal 70, entry \d+\. Approved by Marin\.$/.test(booked), `TK-802 is booked and approved by Marin (${booked})`);
    check((await page.getByRole('button', { name: 'Approve and book' }).count()) === 0, 'the actions are gone once it is booked');
    check((await page.locator('.dm-thread .ui-msg--me', { hasText: 'Marin approved it for booking.' }).count()) === 1, 'the approval is a message from the user in the thread');

    // a document of someone else's workspace is not found
    await page.goto(`${BASE}/demo#/doc/doc-nope`);
    await page.locator('.dm-placeholder').waitFor();
    check(/isn't in your workspace/.test(await page.locator('.dm-placeholder').innerText()), 'an unknown document id says so');

    // a double click on Approve books once
    await sendSample('wf-customs', 'tk-815');
    const sampleId = decodeURIComponent(page.url().split('#/doc/')[1]);
    const entriesBefore = (await workspace()).ledger.length;
    await page.getByRole('button', { name: 'Approve and book' }).dblclick();
    await page.locator('.dm-outcome[data-stage="booked"]').waitFor();
    const after = await workspace();
    check(after.ledger.length === entriesBefore + 1, `a double click on Approve books once (${entriesBefore} -> ${after.ledger.length})`);
    check(after.ledger.filter((l) => l.docId === sampleId).length === 1, 'exactly one ledger entry belongs to the document');
    check((await page.locator('.dm-notice').count()) === 0, 'the double click shows no error');

    // reject asks for a reason
    await sendSample('wf-customs', 'tk-815');
    await page.getByRole('button', { name: 'Reject', exact: true }).click();
    check(await page.getByRole('button', { name: 'Reject document' }).isDisabled(), 'Reject needs a reason');
    await page.getByLabel('Why do you reject it?').fill('Wrong consignee');
    await page.getByRole('button', { name: 'Reject document' }).click();
    await page.locator('.dm-outcome[data-stage="rejected"]').waitFor();
    check(/Rejected by Marin\./.test(await page.locator('.dm-outcome').innerText()), 'a rejected document shows who rejected it');
    check((await page.locator('.dm-thread .ui-msg--me', { hasText: 'Marin rejected it: Wrong consignee' }).count()) === 1, 'the rejection and its reason are a message in the thread');

    // ask the agent (the dev server's fake AI answers), any stage
    const rejectedUrl = page.url();
    await page.getByLabel('Ask the agent').fill('What is the total?');
    await page.getByLabel('Ask the agent').press('Enter');
    await page.locator('.dm-answer').waitFor();
    check((await page.locator('.dm-answer').innerText()) === 'The total is EUR 2,145.81.', 'a question gets the agent\'s answer in the thread');
    check((await page.locator('.dm-qa .ui-msg--me').innerText()).includes('What is the total?'), 'the question is listed as the user\'s message');
    check((await page.locator('.dm-ask input').inputValue()) === '', 'the ask box is empty after the answer');
    check(/just now/.test(await page.locator('.dm-qa .dm-when').innerText()), 'a question just asked reads "just now"');

    // no live readings left: the ask box says so and is off
    await page.route('**/api/demo', async (route) => {
      if (route.request().method() !== 'GET') return route.continue();
      const res = await route.fetch();
      const body = await res.json();
      body.ai.readsLeft = 0;
      await route.fulfill({ response: res, json: body });
    });
    await page.reload();
    await page.locator('.dm-thread').waitFor();
    check(await page.getByLabel('Ask the agent').isDisabled(), 'with no live readings left the ask box is disabled');
    check(/live readings of this demo are used up/.test(await page.locator('.dm-ask__note').innerText()), 'the ask box says the readings are used up');
    await page.unroute('**/api/demo');
    await page.goto(rejectedUrl);
    await page.locator('.dm-thread').waitFor();

    // BK-3381: the surcharge is over the contract; correct it, then approve
    await sendSample('wf-freight-bills', 'bk-3381');
    check((await page.locator('.dm-check.is-failed').filter({ hasText: 'Fuel surcharge is 13.7%' }).count()) === 1, 'BK-3381 shows the surcharge line');
    check((await page.locator('.dm-pagebox__open').getAttribute('href')) === '/demo/samples/bk-3381.pdf', 'a sample links to its original');
    await page.getByRole('button', { name: 'Correct a field' }).click();
    await page.getByLabel('Field').selectOption('fuelSurcharge');
    await page.getByLabel('New value').fill('144.40');
    await page.getByRole('button', { name: 'Save correction' }).click();
    await page.locator('.dm-check', { hasText: /within the contract/ }).waitFor();
    check((await page.locator('.dm-check.is-failed').filter({ hasText: 'Fuel surcharge' }).count()) === 0, 'after the correction the contract check passes');
    check((await page.locator('.dm-outcome').innerText()) === 'Every check passes now. Approve to book it.', 'with every check passing the outcome says to approve');
    check(/Marin corrected fuel surcharge: €208\.40 → €144\.40/.test(await page.locator('.dm-thread').innerText()), 'the correction is listed with who and what');
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'NL', exact: true }).click()]);
    await page.locator('.dm-thread').waitFor();
    await page.locator('.dm-check', { hasText: /binnen de/ }).first().waitFor();
    check(/Marin corrigeerde brandstoftoeslag/.test(await page.locator('.dm-thread').innerText()), 'the correction reads in Dutch');
    check((await page.locator('.dm-label').innerText()) === 'Demo-bedrijf', 'the document view keeps the Demo company label (NL)');
    check((await page.locator('.dm-outcome').innerText()) === 'Alle controles slagen nu. Keur goed om te boeken.', 'the same outcome reads in Dutch');
    await page.screenshot({ path: `${SHOTS}document-nl-desktop-corrected.png`, fullPage: true });
    await page.getByRole('button', { name: 'Goedkeuren en boeken' }).click();
    await page.locator('.dm-outcome[data-stage="booked"]').waitFor();
    check(/Goedgekeurd door Marin/.test(await page.locator('.dm-outcome').innerText()), 'BK-3381 is approved after the correction (NL)');

    await context.close();
  }

  // ---- a booked document on a phone
  {
    const { context, page } = await open(browser, { width: 390, height: 844 }, 'en');
    await signIn(page, 'Marin');
    await page.goto(`${BASE}/demo#/doc/doc-seed-tk-802`);
    await page.getByRole('button', { name: 'Approve and book' }).waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '[390px] a waiting document has no sideways scroll');
    await page.getByRole('button', { name: 'Approve and book' }).click();
    await page.locator('.dm-outcome[data-stage="booked"]').waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '[390px] a booked document has no sideways scroll');
    check(await page.locator('.dm-label').isVisible(), '[390px] the document view shows the Demo company label');
    await page.screenshot({ path: `${SHOTS}document-en-mobile-booked.png`, fullPage: true });
    await context.close();
  }

  // ---- phone, both languages
  for (const lang of ['en', 'nl']) {
    const { context, page } = await open(browser, { width: 390, height: 844 }, lang);
    await page.goto(`${BASE}/demo`);
    await page.locator('.dm-auth').waitFor();
    await page.screenshot({ path: `${SHOTS}signin-${lang}-mobile.png` });
    await signIn(page, 'Marin');
    check((await page.locator('.dm-row').count()) === 5, `[${lang} 390px] the table shows 5 rows`);
    check(await page.locator('.dm-label').isVisible(), `[${lang} 390px] the Demo company label is visible`);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `[${lang} 390px] no sideways page scroll`);
    await page.screenshot({ path: `${SHOTS}workflows-${lang}-mobile.png` });
    await page.locator('.dm-row').first().click();
    await page.locator('.dm-doc').first().waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `[${lang} 390px] the workflow page has no sideways scroll`);
    check((await page.locator('.dm-drop__notice').innerText()).startsWith(lang === 'nl' ? 'Documenten die u uploadt' : 'Documents you upload'), `[${lang} 390px] the upload notice shows`);
    await page.screenshot({ path: `${SHOTS}workflow-${lang}-mobile.png`, fullPage: true });
    await page.locator('.dm-actions .ui-btn').first().click();
    await page.locator('.dm-menu__list').waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `[${lang} 390px] the sample menu fits the screen`);
    await page.screenshot({ path: `${SHOTS}workflow-${lang}-mobile-menu.png` });
    await context.close();
  }

  // ---- Asks you, Booked, Audit log, search and reset
  {
    const { context, page } = await open(browser, { width: 1440, height: 900 }, 'en');
    await signIn(page, 'Marin');
    const workspace = () =>
      page.evaluate(async () => {
        const s = JSON.parse(window.localStorage.getItem('farvex_demo_session'));
        const r = await fetch('/api/demo', { headers: { Authorization: `Bearer ${s.token}` } });
        return (await r.json()).workspace;
      });
    const side = (name) => page.locator('.dm-side .ui-win__nav', { hasText: name });
    const entries = page.locator('a.dm-entry');
    const auditRows = page.locator('.dm-auditrow:not(.dm-cols)');
    const ws0 = await workspace();

    // Asks you: the waiting document, with why it waits
    await side('Asks you').click();
    await page.locator('.dm-doc').first().waitFor();
    check((await page.locator('.dm-doc').count()) === 1, 'Asks you lists the one waiting document');
    check(/TK-802/.test(await page.locator('.dm-doc').innerText()) && (await page.locator('.dm-doc small').innerText()).startsWith('Over the approval limit · '), 'the line says why it waits');
    await page.screenshot({ path: `${SHOTS}asks-en-desktop.png`, fullPage: true });
    await page.locator('.dm-doc').click();
    await page.locator('.dm-thread').waitFor();
    check(/#\/doc\/doc-seed-tk-802$/.test(page.url()), 'a row in Asks you opens the document');
    check((await page.locator('.dm-search').count()) === 0, 'the search box is hidden on the document view');
    await page.evaluate(() => window.addEventListener('keydown', (e) => e.key === '/' && (window.__slashPrevented = e.defaultPrevented)));
    await page.keyboard.press('/');
    check((await page.evaluate(() => window.__slashPrevented)) === false, '"/" is left alone on the document view');
    await page.goBack();
    await page.locator('.dm-doc').first().waitFor();
    await page.locator('.dm-search input').fill('zzz');
    check((await page.locator('.dm-empty').innerText()) === 'Nothing matches “zzz”.', 'a search with no match in Asks you says so');
    await page.locator('.dm-search input').fill('');

    // Booked: 8 entries at the start, totals, the SAP filter
    await side('Booked').first().click();
    await entries.first().waitFor();
    check((await entries.count()) === ws0.ledger.length && ws0.ledger.length === 8, `Booked shows 8 entries (${await entries.count()})`);
    check((await page.locator('.dm-toolbar__title').innerText()) === 'Booked in every ledger', 'Booked says which ledgers it shows');
    check(/^\d{1,2} \w{3}$/.test((await entries.first().locator('.dm-e-date').innerText()).trim()), 'the first entry has a short date');
    check(/^70-\d+$/.test(await entries.first().locator('.dm-e-entry').innerText()), 'an entry reads 70-<number>');
    check(/^\d+ 4\d{3} \w|^\d{4} \w|^1600 /.test(await entries.first().locator('.dm-e-account').innerText()), 'an entry shows its account and name');
    const entryNumbers = (await entries.locator('.dm-e-entry').allInnerTexts()).map((x) => Number(x.slice(3)));
    check(entryNumbers.every((n, i) => i === 0 || entryNumbers[i - 1] > n), 'entries run newest first');
    const euro = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sumOf = (list, k) => Math.round(list.reduce((a, e) => a + e[k], 0) * 100) / 100;
    check((await page.locator('.dm-entry--totals .dm-e-total').innerText()) === `€${euro(sumOf(ws0.ledger, 'total'))}`, 'the totals row adds up the totals');
    await page.screenshot({ path: `${SHOTS}booked-en-desktop.png`, fullPage: true });

    // the CSV: header + 8 rows, plain amounts, logged in the audit
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()]);
    const today = new Date();
    const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    check(download.suggestedFilename() === `eurofreight-all-${localToday}.csv`, `the CSV is named ${download.suggestedFilename()} (today, local time)`);
    const raw = fs.readFileSync(await download.path(), 'utf8');
    check(raw.startsWith('\uFEFF'), 'the CSV starts with a UTF-8 byte order mark');
    const csv = raw.replace(/^\uFEFF/, '');
    const lines = csv.trim().split('\n');
    check(lines.length === 9, `the CSV has a header and 8 rows (${lines.length} lines)`);
    check(lines[0] === '"Date","Supplier","Document","Account","Account name","Net","VAT","Total","Currency","Entry","Ledger","Approved by"', 'the CSV header lists the twelve columns');
    check(lines.slice(1).every((l) => l.split('","').length === 12 && /"\d+\.\d{2}","\d+\.\d{2}","\d+\.\d{2}","[A-Z]{3}"/.test(l)), 'every CSV row has twelve cells and plain 2-decimal amounts');
    check(!/"\d{1,3},\d{3}/.test(csv), 'no CSV amount has a thousands separator');
    check((await page.locator('.dm-cols.dm-entry .dm-e-date').innerText()) === 'Document date', 'the date column is labelled "Document date"');

    // escaping, negative amounts and mixed currencies, with the entries replaced on the way in (nothing is booked)
    let downloads = 0;
    page.on('download', () => (downloads += 1));
    await page.route('**/api/demo', async (route) => {
      if (route.request().method() !== 'GET') return route.continue();
      const res = await route.fetch();
      const body = await res.json();
      Object.assign(body.workspace.ledger[0], { supplier: '=SUM(A1)', documentNumber: '+1,"q"\nz', net: -500, vat: 0, total: -500 });
      Object.assign(body.workspace.ledger[1], { supplier: '@x', currency: 'USD' });
      await route.fulfill({ response: res, json: body });
    });
    await page.reload();
    await entries.first().waitFor();
    check((await page.locator('.dm-entry--totals .dm-e-name').innerText()) === 'Mixed currencies', 'mixed currencies are named in the totals row');
    const exportsBefore = (await workspace()).audit.filter((e) => e.action === 'exported').length;
    downloads = 0;
    const [tricky] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).dblclick()]);
    const trickyCsv = fs.readFileSync(await tricky.path(), 'utf8');
    await page.waitForTimeout(800);
    check(downloads === 1, `a double click on Export CSV downloads once (${downloads})`);
    check((await workspace()).audit.filter((e) => e.action === 'exported').length === exportsBefore + 1, 'a double click logs one export');
    check(trickyCsv.includes('"\'=SUM(A1)"') && trickyCsv.includes('"\'@x"'), 'a supplier starting with = or @ is prefixed');
    check(trickyCsv.includes('"\'+1,""q""\nz"'), 'commas, quotes, newlines and a leading + are escaped in a document number');
    check(trickyCsv.includes('"-500.00"') && !trickyCsv.includes("\"'-500.00\"") && trickyCsv.includes('"0.00"'), 'a negative amount and a zero VAT stay numbers');
    await page.unroute('**/api/demo');
    await page.reload();
    await entries.first().waitFor();
    await page.waitForFunction(async () => {
      const s = JSON.parse(window.localStorage.getItem('farvex_demo_session'));
      const r = await fetch('/api/demo', { headers: { Authorization: `Bearer ${s.token}` } });
      return (await r.json()).workspace.audit.some((e) => e.action === 'exported');
    });
    check(true, 'the export is written to the audit log');

    // search "maas" leaves one row; the SAP filter shows only SAP
    await page.locator('.dm-search input').fill('maas');
    await page.waitForFunction(() => document.querySelectorAll('a.dm-entry').length === 1);
    check(/Maas/i.test(await entries.first().innerText()), 'search "maas" leaves one Booked row');
    await page.locator('.dm-search input').fill('zzz');
    check((await page.locator('.dm-empty').innerText()) === 'Nothing matches “zzz”.', 'a search with no match in Booked says so');
    await page.locator('.dm-search input').fill('');
    await page.locator('.dm-side a', { hasText: 'SAP' }).click();
    await page.waitForFunction(() => document.querySelector('.dm-toolbar__title')?.textContent === 'Booked in SAP S/4HANA');
    const sap = ws0.ledger.filter((e) => e.ledger === 'sap');
    check((await entries.count()) === sap.length && sap.length > 0 && sap.length < 8, `the SAP filter shows ${sap.length} of 8 entries`);
    check((await entries.locator('.dm-e-ledger').allInnerTexts()).every((x) => x === 'SAP S/4HANA'), 'every filtered row is booked in SAP S/4HANA');
    check((await page.locator('.dm-entry--totals .dm-e-total').innerText()) === `€${euro(sumOf(sap, 'total'))}`, 'the totals follow the filter');
    await page.screenshot({ path: `${SHOTS}booked-sap-en-desktop.png`, fullPage: true });
    await page.locator('.dm-side a', { hasText: 'AFAS' }).click();
    await page.waitForFunction(() => document.querySelector('.dm-toolbar__title')?.textContent === 'Booked in AFAS');
    await page.locator('.dm-side a', { hasText: 'SAP' }).click();
    await entries.first().click();
    await page.locator('.dm-thread').waitFor();
    check(/#\/doc\/doc-seed-/.test(page.url()), 'a Booked row opens its document');

    // Audit log: newest first, readable, hashes, links, the chain verifies
    await side('Audit log').click();
    await auditRows.first().waitFor();
    check((await auditRows.first().innerText()).includes('Exported 8 booked entries as CSV'), 'the newest audit line is the export');
    check((await auditRows.first().locator('.dm-a-actor').innerText()) === 'Marin', 'the audit shows who did it');
    check(/^[0-9a-f]{12}$/.test(await auditRows.first().locator('.dm-a-hash').innerText()), 'the audit shows a 12-character hash');
    const fonts = await page.evaluate(() => [getComputedStyle(document.querySelector('code.dm-a-hash')).fontFamily, getComputedStyle(document.querySelector('.dm-name b')).fontFamily]);
    check(fonts[0] !== fonts[1] && /mono/i.test(fonts[0]), `the hash is set in the mono font (${fonts[0]})`);
    check((await auditRows.last().innerText()).includes('Opened this workspace'), 'the oldest audit line opens the workspace');
    check((await page.locator('.dm-a-link').count()) > 0, 'audit lines link to their document');
    check((await page.locator('.dm-audit__verdict').innerText()) === '', 'no verdict before it is asked for');
    await page.getByRole('button', { name: 'Verify chain' }).click();
    await page.locator('.dm-audit__verdict:not(:empty)').waitFor();
    const total = (await workspace()).audit.length;
    check((await page.locator('.dm-audit__verdict').innerText()) === `Intact: ${total} entries, every hash matches.`, `Verify chain says intact (${total} entries)`);
    await page.screenshot({ path: `${SHOTS}audit-en-desktop.png`, fullPage: true });
    await page.locator('.dm-search input').fill('exported');
    await page.waitForFunction(() => document.querySelectorAll('.dm-auditrow:not(.dm-cols)').length === 2);
    check((await auditRows.count()) === 2, 'search narrows the audit log to the two exports');
    await page.locator('.dm-search input').fill('Farvex agent');
    await page.waitForFunction(() => document.querySelectorAll('.dm-auditrow:not(.dm-cols)').length > 1);
    check((await auditRows.locator('.dm-a-actor').allInnerTexts()).every((x) => x === 'Farvex agent'), 'search finds audit lines by actor');
    await page.locator('.dm-search input').fill('');

    // change something, then reset: Asks you is back to 1 and the new entry is gone
    await page.goto(`${BASE}/demo#/doc/doc-seed-tk-802`);
    await page.getByRole('button', { name: 'Approve and book' }).click();
    await page.locator('.dm-outcome[data-stage="booked"]').waitFor();
    await page.goto(`${BASE}/demo#/asks`);
    await page.locator('.dm-empty').waitFor();
    check((await page.locator('.dm-empty').innerText()) === 'Nothing waits for you.', 'with nothing waiting, Asks you says so');
    check((await side('Asks you').locator('em').innerText()) === '0', 'the sidebar counts 0 waiting after the approval');
    await page.getByRole('button', { name: 'Reset demo' }).click();
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await page.waitForFunction(() => window.location.hash === '#/workflows' && document.querySelectorAll('.dm-row').length === 5);
    check((await side('Asks you').locator('em').innerText()) === '1', 'Reset brings back Asks you 1');
    await side('Asks you').click();
    await page.locator('.dm-doc').first().waitFor();
    check((await page.locator('.dm-doc').count()) === 1, 'Asks you lists the waiting document again');
    await side('Booked').first().click();
    await entries.first().waitFor();
    check((await entries.count()) === 8, 'Booked is back to 8 entries after the reset');

    // Dutch: every view
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'NL', exact: true }).click()]);
    await entries.first().waitFor();
    check((await page.locator('.dm-toolbar__title').innerText()) === 'Geboekt in alle administraties', 'Booked reads in Dutch');
    check(await page.getByRole('button', { name: 'CSV exporteren' }).isVisible(), 'the export button reads in Dutch');
    check((await entries.first().locator('.dm-e-by').innerText()) === 'Regels, onder de grens', 'the automatic booker reads "Regels, onder de grens" in Dutch');
    await page.locator('.dm-search input').fill('maas');
    await page.waitForFunction(() => document.querySelector('.dm-toolbar__meta')?.textContent === '1 boeking');
    check(true, 'one entry reads "1 boeking"');
    await page.locator('.dm-search input').fill('');
    await page.waitForFunction(() => document.querySelectorAll('a.dm-entry').length === 8);
    await page.screenshot({ path: `${SHOTS}booked-nl-desktop.png`, fullPage: true });
    await page.locator('.dm-side a', { hasText: 'SAP' }).click();
    await page.waitForFunction(() => document.querySelector('.dm-toolbar__title')?.textContent === 'Geboekt in SAP S/4HANA');
    await page.screenshot({ path: `${SHOTS}booked-sap-nl-desktop.png`, fullPage: true });
    await page.locator('.dm-search input').fill('zzz');
    check((await page.locator('.dm-empty').innerText()) === 'Niets gevonden voor “zzz”.', 'an empty search reads in Dutch');
    await page.locator('.dm-search input').fill('');
    await side('Vraagt u').click();
    await page.locator('.dm-doc').first().waitFor();
    check((await page.locator('.dm-doc small').innerText()).startsWith('Boven de goedkeuringsgrens · '), 'Asks you gives its line in Dutch');
    await page.screenshot({ path: `${SHOTS}asks-nl-desktop.png`, fullPage: true });
    await side('Auditlog').click();
    await auditRows.first().waitFor();
    await page.getByRole('button', { name: 'Keten controleren' }).click();
    await page.locator('.dm-audit__verdict:not(:empty)').waitFor();
    check(/^Ongeschonden: \d+ regels, elke hash klopt\.$/.test(await page.locator('.dm-audit__verdict').innerText()), 'Verify chain reads in Dutch');
    check((await auditRows.last().innerText()).includes('Werkomgeving geopend'), 'audit lines read in Dutch');
    check((await auditRows.locator('.dm-a-actor').allInnerTexts()).includes('Regels'), 'the audit shows the actor "Rules" as "Regels" in Dutch');
    await page.screenshot({ path: `${SHOTS}audit-nl-desktop.png`, fullPage: true });
    await page.goto(`${BASE}/demo#/workflow/wf-freight-bills`);
    await page.locator('.dm-doc').first().waitFor();
    await page.screenshot({ path: `${SHOTS}workflow-nl-desktop.png`, fullPage: true });
    await page.goto(`${BASE}/demo#/doc/doc-seed-tk-802`);
    await page.locator('.dm-thread').waitFor();
    await page.locator('.dm-check').first().waitFor();
    await page.screenshot({ path: `${SHOTS}document-nl-desktop.png`, fullPage: true });
    await context.close();
  }

  // ---- Asks you, Booked and Audit on a phone
  {
    const { context, page } = await open(browser, { width: 390, height: 844 }, 'en');
    await signIn(page, 'Marin');
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    await page.goto(`${BASE}/demo#/asks`);
    await page.locator('.dm-doc').first().waitFor();
    check(await fits(), '[390px] Asks you has no sideways scroll');
    await page.screenshot({ path: `${SHOTS}asks-en-mobile.png`, fullPage: true });
    await page.goto(`${BASE}/demo#/booked`);
    await page.locator('a.dm-entry').first().waitFor();
    check(await fits(), '[390px] Booked has no sideways scroll');
    check(!(await page.locator('a.dm-entry').first().locator('.dm-e-net').isVisible()), '[390px] a Booked row is stacked: supplier and document, total, entry');
    check((await page.locator('a.dm-entry').first().locator('.dm-e-entry').isVisible()) && (await page.locator('a.dm-entry').first().locator('.dm-e-total').isVisible()), '[390px] a Booked row keeps its total and entry');
    check(await page.getByRole('button', { name: 'Export CSV' }).isVisible(), '[390px] Export CSV is reachable');
    await page.screenshot({ path: `${SHOTS}booked-en-mobile.png`, fullPage: true });
    await page.goto(`${BASE}/demo#/audit`);
    await page.locator('.dm-auditrow:not(.dm-cols)').first().waitFor();
    check(await fits(), '[390px] the audit log has no sideways scroll');
    await page.screenshot({ path: `${SHOTS}audit-en-mobile.png`, fullPage: true });
    await page.getByRole('button', { name: 'Reset demo' }).click();
    check((await page.getByRole('button', { name: 'Cancel' }).isVisible()) && (await fits()), '[390px] the reset question fits the screen');
    await page.screenshot({ path: `${SHOTS}reset-en-mobile.png` });
    await context.close();
  }

  // ---- a 1180px window: the Booked columns keep room for the supplier
  {
    const { context, page } = await open(browser, { width: 1180, height: 800 }, 'en');
    await signIn(page, 'Marin');
    await page.goto(`${BASE}/demo#/booked`);
    await page.locator('a.dm-entry').first().waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '[1180px] Booked has no sideways scroll');
    const w = await page.locator('a.dm-entry').first().locator('.dm-e-name').evaluate((el) => el.getBoundingClientRect().width);
    check(w >= 160, `[1180px] the supplier column is at least 160px wide (${Math.round(w)}px)`);
    await page.screenshot({ path: `${SHOTS}booked-en-1180.png`, fullPage: true });
    await context.close();
  }

  // ---- a 1024px laptop
  {
    const { context, page } = await open(browser, { width: 1024, height: 768 }, 'en');
    await signIn(page, 'Marin');
    await page.screenshot({ path: `${SHOTS}workflows-en-1024.png` });
    await page.goto(`${BASE}/demo#/doc/doc-seed-tk-802`);
    await page.locator('.dm-thread').waitFor();
    check((await page.locator('.ui-doc__page').evaluate((el) => el.getBoundingClientRect().width)) >= 380, '[1024px] the page column is at least 380px wide');
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '[1024px] the document view has no sideways scroll');
    await page.screenshot({ path: `${SHOTS}document-en-1024.png`, fullPage: true });
    await page.goto(`${BASE}/demo#/booked`);
    await page.locator('a.dm-entry').first().waitFor();
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '[1024px] Booked has no sideways scroll');
    await page.screenshot({ path: `${SHOTS}booked-en-1024.png`, fullPage: true });
    await context.close();
  }

  // ---- final review fixes: reading line, duplicate wording, arriving checks, approve guard, sign-out, Booked at 1300 px
  {
    const { context, page } = await open(browser, { width: 1440, height: 900 }, 'en');
    await signIn(page, 'Marin');
    const session = await page.evaluate(() => JSON.parse(window.localStorage.getItem('farvex_demo_session')));

    // W4: a seeded document shows how long its reading took, the XML one says no AI
    await page.goto(`${BASE}/demo#/doc/doc-seed-tk-802`);
    await page.locator('.dm-thread').waitFor();
    check(/^Read 1 page in \d\.\d s$/.test(await page.locator('.dm-reading').innerText()), 'a seeded document shows "Read 1 page in X.X s"');
    await page.screenshot({ path: `${SHOTS}document-seed-en-desktop.png`, fullPage: true });
    await page.goto(`${BASE}/demo#/doc/doc-seed-22-0433`);
    await page.locator('.dm-thread').waitFor();
    check((await page.locator('.dm-reading').innerText()) === 'Read from XML, no AI', 'the seeded XML invoice says "Read from XML, no AI"');

    // W2 and W6: a sample that is already booked waits as a duplicate, with the entry number as printed; its checks arrive one by one
    await page.goto(`${BASE}/demo#/workflow/wf-freight-bills`);
    await page.locator('.dm-doc').first().waitFor();
    await page.getByRole('button', { name: 'Send in a sample' }).click();
    await page.locator('.dm-menu__item[data-sample="fx-9851"]').click();
    await page.locator('.dm-thread').waitFor();
    const dupLine = await page.locator('.dm-check.is-failed', { hasText: 'Already booked' }).innerText();
    check(/entry 70-\d+:/.test(dupLine) && !/entry-\d+/.test(dupLine), `the duplicate line prints the entry number as shown in Booked (${dupLine.slice(0, 40)})`);
    const delays = await page.locator('.dm-check.is-arriving').evaluateAll((els) => els.map((el) => getComputedStyle(el).animationDelay));
    check(delays.length >= 5 && delays[1] === '0.07s' && delays[2] === '0.14s', `a just-received document staggers its check lines (${delays.slice(0, 3).join(', ')})`);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    check((await page.locator('.dm-check.is-arriving').first().evaluate((el) => getComputedStyle(el).animationName)) === 'none', 'reduced motion turns the check animation off');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    check((await page.locator('.dm-check.is-arriving').first().evaluate((el) => getComputedStyle(el).animationName)) === 'dm-check-in', 'without reduced motion the checks animate in');
    await page.goto(`${BASE}/demo#/doc/doc-seed-tk-802`);
    await page.locator('.dm-thread').waitFor();
    check((await page.locator('.dm-check.is-arriving').count()) === 0, 'an older document shows its checks at once');

    // W5: a document with a missing required field cannot be approved
    const noDate = fs.readFileSync(new URL('../public/demo/samples/rps-22-0451.xml', import.meta.url), 'utf8').replace(/<cbc:IssueDate>[^<]*<\/cbc:IssueDate>/, '');
    const blankId = await page.evaluate(async ({ token, xml }) => {
      const r = await fetch('/api/demo', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'upload', workflowId: 'wf-ubl-invoices', fileName: 'nodate.xml', mediaType: 'application/xml', data: btoa(xml) }),
      });
      return (await r.json()).result.docId;
    }, { token: session.token, xml: noDate });
    await page.goto(`${BASE}/demo#/doc/${blankId}`);
    await page.reload(); // the page learns about a document uploaded behind its back only from a fresh load
    await page.locator('.dm-thread').waitFor();
    check(await page.getByRole('button', { name: 'Approve and book' }).isDisabled(), 'Approve and book is disabled while a required field is missing');
    check(/Fill in the missing fields first/.test(await page.locator('.dm-docactions__hint').innerText()), 'the missing-field hint is shown');

    // S5: sign out deletes the workspace on the server
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.locator('.dm-auth').waitFor();
    let status = 0;
    for (let i = 0; i < 20 && status !== 410; i++) {
      await page.waitForTimeout(100);
      status = (await fetch(`${BASE}/api/demo`, { headers: { Authorization: `Bearer ${session.token}` } })).status;
    }
    check(status === 410, `after Sign out the old token is rejected (HTTP ${status})`);
    await context.close();
  }

  // ---- S8: the local server answers only to its own host names
  {
    const get = (host) => new Promise((resolve, reject) => {
      const url = new URL(BASE);
      http.get({ host: url.hostname, port: url.port, path: '/demo', headers: { host } }, (res) => { res.resume(); resolve(res.statusCode); }).on('error', reject);
    });
    const own = new URL(BASE).host;
    check((await get(own)) === 200 && (await get('evil.example')) === 400 && (await get(`evil.example:${new URL(BASE).port}`)) === 400, 'the dev server rejects a Host header that is not its own (400)');
  }

  // ---- Booked at 1300 px and 1320 px: the last column is never clipped by the row
  {
    const { context, page } = await open(browser, { width: 1300, height: 800 }, 'en');
    await signIn(page, 'Marin');
    await page.goto(`${BASE}/demo#/booked`);
    await page.locator('a.dm-entry').first().waitFor();
    const overflow = () => page.evaluate(() => [...document.querySelectorAll('a.dm-entry')].filter((r) => r.scrollWidth > r.clientWidth + 1).length);
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth) && (await overflow()) === 0, '[1300px] Booked rows do not overflow');
    await page.screenshot({ path: `${SHOTS}booked-en-1300.png`, fullPage: true });
    await page.setViewportSize({ width: 1320, height: 800 });
    await page.waitForTimeout(100);
    const by = page.locator('a.dm-entry').first().locator('.dm-e-by');
    check((await overflow()) === 0 && (await by.isVisible()), '[1320px] Booked rows do not overflow and show Approved by');
    check((await by.evaluate((el) => el.scrollWidth <= el.clientWidth)) && /^Marin$|^Rules, under limit$/.test((await by.innerText()).trim()), '[1320px] the Approved by text is not clipped');
    const labels = await page.locator('a.dm-entry .dm-e-by').allInnerTexts();
    check(labels.includes('Rules, under limit') && !labels.includes('Rules'), 'a booking by the rules reads "Rules, under limit"');
    await page.screenshot({ path: `${SHOTS}booked-en-1320.png`, fullPage: true });
    await context.close();
  }

  // ---- Booked in Dutch at 1320 px: "Regels, onder de grens" shows in full (the cell wraps)
  {
    const { context, page } = await open(browser, { width: 1320, height: 800 }, 'nl');
    await signIn(page, 'Marin');
    await page.goto(`${BASE}/demo#/booked`);
    await page.locator('a.dm-entry').first().waitFor();
    const by = page.locator('a.dm-entry').first().locator('.dm-e-by');
    check((await by.innerText()).trim() === 'Regels, onder de grens', '[nl 1320px] the rules booking reads "Regels, onder de grens"');
    check(await by.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight), '[nl 1320px] the Approved by cell shows its full text (nothing cut off)');
    await page.screenshot({ path: `${SHOTS}booked-nl-1320.png`, fullPage: true });
    await context.close();
  }
} finally {
  await browser.close();
}

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nAll demo browser checks passed.');
