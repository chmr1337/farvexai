import '../styles/pages/book.css';
import { useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useT } from '../context/AppContext';
import { FarvexMark } from '../site/Brand';
import { Page } from '../site/Shell';
import { Closing, ARROW } from '../site/Closing';
import { Html, v } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { briefingWindow, processApps, scopeChecks, volumeStat } from '../site/frags-c';
import { dispatchLead, EMAIL_REGEX } from '../utils/leadSubmit';

/* the lead contract's scope values (what the inbox receives) with the words a visitor reads */
const SCOPES: Array<[string, string, string]> = [
  ['Document Vision OCR & Invoice Clearance', 'Invoices and document reading', 'Facturen en documentherkenning'],
  ['ERP Workflow Orchestration (Exact / SAP)', 'Workflows in Exact Online or SAP', 'Workflow-automatisering in Exact / SAP'],
  ['Autonomous Mission Agent Swarm', 'Guarded agents', 'Bewaakte agents'],
  ['Predictive Maintenance & Risk Scoring', 'Forecasts and risk scoring', 'Voorspellingen en risicoscores'],
  ['Private Sovereign Vector RAG Core', 'Archive search', 'Archief doorzoeken'],
];

/** the old page's two checks (a name of two characters or more, EMAIL_REGEX) as the fields' own validity,
    set before system.js reads it, so the kit shows the reason under the field */
function syncValidity(form: HTMLFormElement) {
  const name = form.elements.namedItem('name');
  const email = form.elements.namedItem('email');
  if (name instanceof HTMLInputElement) name.setCustomValidity(name.value === '' || name.value.trim().length >= 2 ? '' : 'name');
  if (email instanceof HTMLInputElement) email.setCustomValidity(email.value === '' || EMAIL_REGEX.test(email.value.trim()) ? '' : 'email');
}

export function BookPage() {
  const { t } = useT();
  usePageMeta(
    t('Book a 45-minute briefing | Farvex AI', 'Plan een briefing van 45 minuten | Farvex AI'),
    t(
      'Map one workflow with a Farvex engineer in 45 minutes: where the documents come in, the throughput and cost, and a one-page scope. No cost, by video or in the Rotterdam region.',
      'Breng één workflow in kaart met een Farvex-engineer in 45 minuten: waar de documenten binnenkomen, de doorvoer en kosten, en een scope van één pagina. Kosteloos, via video of in de regio Rotterdam.'
    ),
    '/book'
  );

  const renderTsRef = useRef<number>(Date.now());
  const statusRef = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const say = (text: string) => {
    if (statusRef.current) statusRef.current.textContent = text;
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    // system.js has already marked the fields that fail and moved the focus to the first one
    if (busy || !form.checkValidity()) return;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '');

    setBusy(true);
    const wait = window.setTimeout(() => say(t('Sending…', 'Versturen…')), 300);
    const outcome = await dispatchLead({
      type: 'booking',
      name: value('name').trim(),
      email: value('email').trim(),
      company: value('company'),
      scope: value('scope'),
      message: value('message').trim() || t('Briefing requested. No further notes.', 'Briefing aangevraagd. Geen extra notities.'),
      honeypot: value('_farvex_hp_node'),
      renderTs: renderTsRef.current,
    });
    window.clearTimeout(wait);
    setBusy(false);

    if (outcome.status === 'ok') {
      form.reset();
      say(
        t(
          `Briefing requested. Two or three time slots arrive within one working day. Reference: ${outcome.ref}`,
          `Briefing aangevraagd. Binnen één werkdag krijgt u twee of drie tijdstippen. Referentie: ${outcome.ref}`
        )
      );
    } else if (outcome.status === 'rate_limited') {
      say(
        t(
          'Too many requests from this connection. Try again in 10 minutes or email farvexai@gmail.com.',
          'Te veel aanvragen vanaf deze verbinding. Probeer het over 10 minuten opnieuw of mail farvexai@gmail.com.'
        )
      );
    } else if (outcome.status === 'network_error') {
      say(t('Could not reach the server. Try again or email farvexai@gmail.com.', 'Geen verbinding met de server. Probeer het opnieuw of mail farvexai@gmail.com.'));
    } else if (outcome.status === 'rejected') {
      say(t('The request was not accepted. Check your details or email farvexai@gmail.com.', 'De aanvraag is niet geaccepteerd. Controleer uw gegevens of mail farvexai@gmail.com.'));
    } else {
      say(t('Your request was not sent. Please email farvexai@gmail.com directly.', 'Uw aanvraag is niet verstuurd. Mail rechtstreeks naar farvexai@gmail.com.'));
    }
  }

  const h1 = t('One workflow, mapped in 45 minutes', 'Eén workflow in kaart in 45 minuten');

  const steps: Array<{ title: string; text: string; html: string; cls: string; style: Record<string, string>; stage: string; loop?: boolean }> = [
    {
      title: t('Walk through one process', 'Loop één proces door'),
      text: t(
        'Where the documents come in, and which ERP, CRM or ledger needs the checked output.',
        'Waar documenten binnenkomen en welk ERP, CRM of grootboek de gecontroleerde data krijgt.'
      ),
      html: processApps(t),
      cls: 'at-rise fit',
      style: { '--ax': '24px', '--ay': '40px', '--fit-max': '380px' },
      stage: 'stage stage--fade-b',
      loop: true,
    },
    {
      title: t('Count the throughput and cost', 'Reken doorvoer en kosten door'),
      text: t(
        'Monthly volume times handling cost, plus error rework, checked against your own logs.',
        'Maandvolume maal verwerkingskosten, plus herstel van fouten, te toetsen aan uw eigen logs.'
      ),
      html: volumeStat(t),
      cls: 'at-corner',
      style: { '--ax': '24px', '--ay': '40px' },
      stage: 'stage stage--fade-br',
    },
    {
      title: t('Get a one-page scope', 'Ontvang een scope van één pagina'),
      text: t(
        'Connectors, approval guardrails and the build schedule, before any build starts.',
        'Koppelingen, goedkeuringsregels en de bouwplanning, nog voordat er iets gebouwd wordt.'
      ),
      html: scopeChecks(t),
      cls: 'at-rise fit',
      style: { '--ax': '24px', '--ay': '40px', '--fit-max': '340px' },
      stage: 'stage',
    },
  ];

  // the figure on its own, its unit opening the caption, so four fit one row at any width
  const figures: Array<[string, string]> = [
    ['45', t('minutes on one workflow, with the engineer who would build it', 'minuten over één workflow, met de engineer die het zou bouwen')],
    ['€0', t('for the briefing, whatever you decide after', 'voor de briefing, wat u daarna ook besluit')],
    ['1', t('working day until two or three time slots arrive', 'werkdag tot er twee of drie tijdstippen binnen zijn')],
    ['5', t('working days, usually, from request to briefing', 'werkdagen, meestal, van aanvraag tot briefing')],
  ];

  const faqs: Array<[string, ReactNode]> = [
    [
      t('What does the briefing cost?', 'Wat kost de briefing?'),
      t(
        'Nothing. If you go ahead, the scoped first build gets a fixed price before any code is written.',
        'Niets. Als u verder wilt, krijgt de afgebakende eerste oplevering een vaste prijs voordat er code wordt geschreven.'
      ),
    ],
    [
      t('Do our documents need to be clean first?', 'Moeten onze documenten eerst netjes zijn?'),
      t('No. Bring a rough monthly volume and one real example. Messy scans are the baseline.', 'Nee. Neem een globaal maandvolume en één echt voorbeeld mee. Rommelige scans zijn het uitgangspunt.'),
    ],
    [
      t('How soon can we meet?', 'Hoe snel kunnen we spreken?'),
      t('Usually within five working days. Mark it urgent in the notes for an earlier slot.', 'Meestal binnen vijf werkdagen. Zet urgentie in de toelichting voor een eerdere plek.'),
    ],
    [
      t('Who sees what we share?', 'Wie ziet wat we delen?'),
      t(
        'Only the engineering leads who run Farvex. Your data stays in the EU and is deleted on request.',
        'Alleen de engineers die Farvex runnen. Uw gegevens blijven in de EU en worden op verzoek gewist.'
      ),
    ],
    [
      t('Can we meet in person?', 'Kunnen we elkaar ook ontmoeten?'),
      t('Yes, in the Rotterdam region, or by video. The briefing runs in English or Dutch.', 'Ja, in de regio Rotterdam, of via video. De briefing is in het Nederlands of Engels.'),
    ],
  ];

  return (
    <Page closing={<Closing href="#book-form" />}>
      {/* ---------------------------------------------------------------- hero: centred, the agent reading a phone photo in the lit frame */}
      <section className="hero hero--centred fb" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text">
            <div className="hero__c">
              <a className="pill" href="#covers">
                <span>{t('45 minutes, no cost', '45 minuten, kosteloos')}</span>
                <span className="muted">{t('See what it covers', 'Bekijk wat het dekt')}</span>
              </a>
              <h1 id="hero-h" aria-label={h1}>
                <FarvexMark /> {h1}
              </h1>
              <p className="hero__lead">
                {t(
                  'Bring one real document and a monthly volume. Get the cost worked out and a one-page scope.',
                  'Neem één echt document en een maandvolume mee. U krijgt de kosten doorgerekend en een scope van één pagina.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="#book-form">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="/contact">
                  {t('Ask a question', 'Stel een vraag')}
                </a>
              </div>
            </div>
            <div
              className="hero__window"
              data-fx="gradient-mesh"
              data-fx-seed="31"
              role="img"
              aria-label={t(
                'A Farvex agent reads a phone photo of a delivery note from Van der Wal Transport: order 4500-1388 and all 11 lines are read, and a handwritten correction on line 7 waits for a person.',
                'Een Farvex-agent leest een foto van een afleverbon van Van der Wal Transport: order 4500-1388 en alle 11 regels zijn gelezen, en een handgeschreven correctie op regel 7 wacht op een mens.'
              )}
            >
              <Html className="ly-piece ui ui-panel fb-win" aria-hidden="true" data-ui="chat" html={briefingWindow(t)} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- covers: steps, three cards with a panel each */}
      <section className="section fb" id="covers" aria-labelledby="covers-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="covers-h">{t('The 45 minutes, in 3 steps', 'De 45 minuten, in 3 stappen')}</h2>
            <p>{t('With the engineer who would build your pipeline.', 'Met de engineer die uw pipeline zou bouwen.')}</p>
          </div>
          <div className="grid fill fb-steps">
            {steps.map((s, i) => (
              <article className="card card--row span-4" key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <div className="panel">
                  <div className={s.stage}>
                    <Html className={s.cls} style={v(s.style)} html={s.html} {...(s.loop ? { 'data-ui-loop': true } : {})} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- briefing: booking-form, the words left, the form right */}
      <section className="section fb" id="briefing" aria-labelledby="briefing-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5 fb-text">
              <h2 id="briefing-h">{t('Book a 45-minute briefing', 'Plan een briefing van 45 minuten')}</h2>
              <p className="t-lead">
                {t(
                  'By video or in the Rotterdam region, in English or Dutch. Two or three time slots arrive within one working day.',
                  'Via video of in de regio Rotterdam, in het Nederlands of Engels. Binnen één werkdag krijgt u twee of drie tijdstippen.'
                )}
              </p>
              <ul className="facts">
                <li>{t('45 minutes on one workflow', '45 minuten over één workflow')}</li>
                <li>{t('With the engineer who would build it', 'Met de engineer die het zou bouwen')}</li>
                <li>{t('Your data stays in the EU', 'Uw gegevens blijven in de EU')}</li>
              </ul>
              <a className="link" href="/contact">
                {t('Send a message instead', 'Liever eerst een bericht sturen')}
              </a>
            </div>
            <div className="span-6 start-7 fb-form">
              <form
                className="form"
                id="book-form"
                noValidate
                aria-labelledby="briefing-h"
                data-fix={t('Fields to fix: {n}.', 'Te verbeteren velden: {n}.')}
                onInputCapture={(e) => syncValidity(e.currentTarget)}
                onSubmitCapture={(e) => syncValidity(e.currentTarget)}
                onSubmit={handleSubmit}
              >
                {/* honeypot: off screen (never display:none), a bot fills it, dispatchLead then sends nothing */}
                <div className="fb-hp" aria-hidden="true">
                  <label htmlFor="_farvex_hp_node">Leave empty</label>
                  <input id="_farvex_hp_node" name="_farvex_hp_node" type="text" tabIndex={-1} autoComplete="off" aria-describedby="_farvex_hp_node-err" />
                  <p className="field__error" id="_farvex_hp_node-err" hidden></p>
                </div>
                <div className="field">
                  <label htmlFor="bName">{t('Your name', 'Uw naam')}</label>
                  <input id="bName" name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} aria-describedby="bName-err" />
                  <p className="field__error" id="bName-err" hidden>
                    {t('Write your full name, at least two characters.', 'Vul uw volledige naam in, minimaal twee tekens.')}
                  </p>
                </div>
                <div className="field">
                  <label htmlFor="bEmail">{t('Work email', 'Zakelijk e-mailadres')}</label>
                  <input id="bEmail" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={150} aria-describedby="bEmail-err" />
                  <p className="field__error" id="bEmail-err" hidden>
                    {t('Write a work email address with an @, like name@company.nl.', 'Vul een zakelijk e-mailadres in met een @, zoals naam@bedrijf.nl.')}
                  </p>
                </div>
                <div className="field">
                  <label htmlFor="bCompany">{t('Organization', 'Organisatie')}</label>
                  <input id="bCompany" name="company" type="text" autoComplete="organization" required maxLength={150} aria-describedby="bCompany-err" />
                  <p className="field__error" id="bCompany-err" hidden>
                    {t('Write the name of your organization.', 'Vul de naam van uw organisatie in.')}
                  </p>
                </div>
                <div className="field">
                  <label htmlFor="bScope">{t('Primary system focus', 'Systeemfocus')}</label>
                  <select id="bScope" name="scope" defaultValue={SCOPES[0][0]} aria-describedby="bScope-err">
                    {SCOPES.map(([value, en, nl]) => (
                      <option key={value} value={value}>
                        {t(en, nl)}
                      </option>
                    ))}
                  </select>
                  <p className="field__error" id="bScope-err" hidden></p>
                </div>
                <div className="field field--full">
                  <label htmlFor="bNotes">{t('Operational bottleneck (optional)', 'Huidige bottleneck (optioneel)')}</label>
                  <textarea
                    id="bNotes"
                    name="message"
                    rows={3}
                    maxLength={5000}
                    placeholder={t(
                      'Roughly 400 supplier invoices monthly, keyed manually into Exact Online.',
                      'Ongeveer 400 inkoopfacturen per maand, handmatig ingevoerd in Exact Online.'
                    )}
                    aria-describedby="bNotes-err"
                  />
                  <p className="field__error" id="bNotes-err" hidden></p>
                </div>
                <div className="btn-row">
                  <button className="btn btn--primary" type="submit" disabled={busy} aria-busy={busy || undefined}>
                    {t('Book a briefing', 'Plan een briefing')}
                  </button>
                </div>
                <p className="form__status" role="status" data-form-status ref={statusRef}></p>
                <p className="t-small muted">
                  {t(
                    'Two or three time slots arrive within one working day. Your details are used only to schedule the briefing. ',
                    'Binnen één werkdag krijgt u twee of drie tijdstippen. Uw gegevens worden alleen gebruikt om de briefing te plannen. '
                  )}
                  <a href="/privacy">{t('Privacy statement', 'Privacyverklaring')}</a>
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- numbers: a statement, the counter-rolls moment */}
      <section className="section ground-surface fb" id="numbers" aria-labelledby="numbers-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="numbers-h">{t('What it costs and how soon', 'Wat het kost en hoe snel')}</h2>
            <p>
              {t(
                'The briefing is free. If you go ahead, the scoped build gets a fixed price before any code is written.',
                'De briefing is gratis. Gaat u verder, dan krijgt de afgebakende bouw een vaste prijs voordat er code wordt geschreven.'
              )}
            </p>
          </div>
          <div className="stats fb-stats" data-moment="counter-rolls">
            {figures.map(([figure, caption]) => (
              <div className="stat" key={caption}>
                <p className="t-stat">{figure}</p>
                <p className="t-small muted">{caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- questions: faq, every answer open */}
      <section className="section fb" id="questions" aria-labelledby="questions-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-4 stack-4">
              <h2 id="questions-h">{t('Questions', 'Vragen')}</h2>
              <p className="muted">{t('Anything else goes to an engineer, not a sales desk.', 'De rest gaat naar een engineer, niet naar een verkoopteam.')}</p>
              <a className="link" href="/contact">
                {t('Ask a question', 'Stel een vraag')}
                {ARROW}
              </a>
            </div>
            <div className="faq span-7 start-6">
              {faqs.map(([q, a]) => (
                <div className="faq__item" key={String(q)}>
                  <h3>{q}</h3>
                  <p>{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
