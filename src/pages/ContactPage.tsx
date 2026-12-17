import '../styles/pages/contact.css';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useT } from '../context/AppContext';
import { SITE_INFO } from '../data/siteData';
import { Page } from '../site/Shell';
import { Closing } from '../site/Closing';
import { Html } from '../site/Html';
import { usePageMeta } from '../site/usePageMeta';
import { replyNote, workflowsWindow } from '../site/frags-c';
import { dispatchLead, EMAIL_REGEX } from '../utils/leadSubmit';

/* the lead contract's scope values (what the inbox receives) with the words a visitor reads */
const SCOPES: Array<[string, string, string]> = [
  ['', 'Choose a topic', 'Kies een onderwerp'],
  ['Document parsing', 'Document reading', 'Documenten lezen'],
  ['Workflow automation', 'Workflow automation', 'Workflow-automatisering'],
  ['AI agents', 'Guarded agents', 'Bewaakte agents'],
  ['Forecasting', 'Forecasts and risk scoring', 'Voorspellingen en risicoscores'],
  ['Internal search', 'Archive search', 'Archief doorzoeken'],
  ['Something else', 'Something else', 'Iets anders'],
];

/** the old page's two checks (a name of two characters or more, EMAIL_REGEX) as the fields' own validity,
    set before system.js reads it, so the kit shows the reason under the field */
function syncValidity(form: HTMLFormElement) {
  const name = form.elements.namedItem('name');
  const email = form.elements.namedItem('email');
  if (name instanceof HTMLInputElement) name.setCustomValidity(name.value === '' || name.value.trim().length >= 2 ? '' : 'name');
  if (email instanceof HTMLInputElement) email.setCustomValidity(email.value === '' || EMAIL_REGEX.test(email.value.trim()) ? '' : 'email');
}

export function ContactPage() {
  const { t, lang } = useT();
  usePageMeta(
    t('Contact a Farvex engineer | Farvex AI', 'Contact met een Farvex-engineer | Farvex AI'),
    t(
      'Describe one workflow and a Farvex engineer replies within two working hours. Email farvexai@gmail.com or call +31 6 39760295, weekdays 09:00 to 18:00 CET.',
      'Beschrijf één workflow en een Farvex-engineer antwoordt binnen twee werkuren. Mail farvexai@gmail.com of bel +31 6 39760295, werkdagen 09:00 tot 18:00 CET.'
    ),
    '/contact'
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
      type: 'contact',
      name: value('name').trim(),
      email: value('email').trim(),
      company: value('company'),
      scope: value('scope') || 'General Enquiry',
      message: value('message'),
      honeypot: value('_farvex_hp_node'),
      renderTs: renderTsRef.current,
    });
    window.clearTimeout(wait);
    setBusy(false);

    if (outcome.status === 'ok') {
      form.reset();
      say(
        t(
          `Message sent. An engineer replies within two working hours. Reference: ${outcome.ref}`,
          `Bericht verstuurd. Een engineer antwoordt binnen twee werkuren. Referentie: ${outcome.ref}`
        )
      );
    } else if (outcome.status === 'rate_limited') {
      say(
        t(
          'Too many messages from this connection. Try again in 10 minutes or email farvexai@gmail.com.',
          'Te veel berichten vanaf deze verbinding. Probeer het over 10 minuten opnieuw of mail farvexai@gmail.com.'
        )
      );
    } else if (outcome.status === 'network_error') {
      say(t('Could not reach the server. Try again or email farvexai@gmail.com.', 'Geen verbinding met de server. Probeer het opnieuw of mail farvexai@gmail.com.'));
    } else if (outcome.status === 'rejected') {
      say(t('The message was not accepted. Check your details or email farvexai@gmail.com.', 'Het bericht is niet geaccepteerd. Controleer uw gegevens of mail farvexai@gmail.com.'));
    } else {
      say(t('Your message was not sent. Please email farvexai@gmail.com directly.', 'Uw bericht is niet verstuurd. Mail rechtstreeks naar farvexai@gmail.com.'));
    }
  }

  const steps: Array<[string, string, string]> = [
    [
      t('Engineer review', 'Beoordeling door een engineer'),
      t('within 2 hours', 'binnen 2 uur'),
      t(
        'An engineer reads your message and replies with a first view on feasibility.',
        'Een engineer leest uw bericht en antwoordt met een eerste oordeel over de haalbaarheid.'
      ),
    ],
    [
      t('Stack walkthrough', 'Technisch gesprek'),
      t('30 minutes', '30 minuten'),
      t(
        'The documents that come in, the target system (Exact Online, SAP or your own SQL) and the monthly volume.',
        'De documenten die binnenkomen, het doelsysteem (Exact Online, SAP of uw eigen SQL) en het maandvolume.'
      ),
    ],
    [
      t('Fixed-price scope', 'Vaste scope en prijs'),
      t('live in 2 to 4 weeks', 'live in 2 tot 4 weken'),
      t(
        'A written integration plan and a fixed timeline, agreed before the build begins.',
        'Een geschreven integratieplan en een vaste planning, afgesproken voordat de bouw begint.'
      ),
    ],
  ];

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: collage, the workflows window and the answered message */}
      <section className="hero hero--collage fc" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <h1 id="hero-h">{t('Tell an engineer where the back office sticks', 'Vertel een engineer waar de backoffice vastloopt')}</h1>
              <p className="hero__lead">
                {t(
                  'Describe one workflow: the documents, the target system and the monthly volume. An engineer replies within two working hours.',
                  'Beschrijf één workflow: de documenten, het doelsysteem en het maandvolume. Een engineer antwoordt binnen twee werkuren.'
                )}
              </p>
              <div className="btn-row">
                <a className="btn btn--primary" href="/book">
                  {t('Book a briefing', 'Plan een briefing')}
                </a>
                <a className="btn btn--secondary" href="#write">
                  {t('Send a message', 'Stuur een bericht')}
                </a>
              </div>
              <p className="hero__proof">
                {t('Or call ', 'Of bel ')}
                <a href={`tel:${SITE_INFO.phoneHref}`}>{SITE_INFO.phone}</a>
                {t(', weekdays 09:00 to 18:00 CET.', ', werkdagen 09:00 tot 18:00 CET.')}
              </p>
            </div>
            <div
              className="hero__art span-6 start-7"
              role="img"
              aria-label={t(
                'Farvex workflows: supplier invoices, freight bills and UBL invoices are live, customs annexes wait for you, and fuel card statements are being scoped after a message that was answered at 10:47.',
                'Farvex-workflows: leveranciersfacturen, vrachtbrieven en UBL-facturen zijn live, douanebijlagen wachten op u, en tankpasoverzichten worden gescoped na een bericht dat om 10:47 is beantwoord.'
              )}
            >
              <Html className="ly-piece ly-piece--main" aria-hidden="true" html={workflowsWindow(t)} />
              <Html className="ly-piece ly-piece--note ui ui-panel fc-note" aria-hidden="true" data-ly-steps="700" html={replyNote(t)} />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- write: booking-form, the words and contacts left, the form right */}
      <section className="section fc" id="write" aria-labelledby="write-h">
        <div className="wrap">
          <div className="grid">
            <div className="span-5 fc-write">
              <h2 id="write-h">{t('Describe the workflow', 'Beschrijf de workflow')}</h2>
              <p className="t-lead">
                {t(
                  'Name the documents that come in, where they must end up and roughly how many a month. You speak with the engineers who build and run Farvex, never an account manager.',
                  'Noem de documenten die binnenkomen, waar ze moeten eindigen en ongeveer hoeveel per maand. U spreekt de engineers die Farvex bouwen en draaien, nooit een accountmanager.'
                )}
              </p>
              <dl className="fc-reach">
                <div>
                  <dt>{t('Email', 'E-mail')}</dt>
                  <dd>
                    <a href={`mailto:${SITE_INFO.email}`}>{SITE_INFO.email}</a>
                    <span>{t('For questions about one workflow', 'Voor vragen over één workflow')}</span>
                  </dd>
                </div>
                <div>
                  <dt>{t('Phone', 'Telefoon')}</dt>
                  <dd>
                    <a href={`tel:${SITE_INFO.phoneHref}`}>{SITE_INFO.phone}</a>
                    <span>{t('Weekdays 09:00 to 18:00 CET', 'Werkdagen 09:00 tot 18:00 CET')}</span>
                  </dd>
                </div>
                <div>
                  <dt>{t('Office', 'Kantoor')}</dt>
                  <dd>
                    <b>{SITE_INFO.location[lang]}</b>
                    <span>
                      KvK {SITE_INFO.kvk} · BTW {SITE_INFO.btw}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
            <div className="span-6 start-7 fc-form">
              <form
                className="form"
                id="contact-form"
                noValidate
                aria-labelledby="write-h"
                data-fix={t('Fields to fix: {n}.', 'Te verbeteren velden: {n}.')}
                onInputCapture={(e) => syncValidity(e.currentTarget)}
                onSubmitCapture={(e) => syncValidity(e.currentTarget)}
                onSubmit={handleSubmit}
              >
                {/* honeypot: off screen (never display:none), a bot fills it, dispatchLead then sends nothing */}
                <div className="fc-hp" aria-hidden="true">
                  <label htmlFor="_farvex_hp_node">Leave this field empty</label>
                  <input id="_farvex_hp_node" name="_farvex_hp_node" type="text" tabIndex={-1} autoComplete="off" aria-describedby="_farvex_hp_node-err" />
                  <p className="field__error" id="_farvex_hp_node-err" hidden></p>
                </div>
                <div className="field">
                  <label htmlFor="cName">{t('Full name', 'Volledige naam')}</label>
                  <input id="cName" name="name" type="text" autoComplete="name" required minLength={2} maxLength={100} aria-describedby="cName-err" />
                  <p className="field__error" id="cName-err" hidden>
                    {t('Write your full name, at least two characters.', 'Vul uw volledige naam in, minimaal twee tekens.')}
                  </p>
                </div>
                <div className="field">
                  <label htmlFor="cEmail">{t('Work email', 'Zakelijk e-mailadres')}</label>
                  <input id="cEmail" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={150} aria-describedby="cEmail-err" />
                  <p className="field__error" id="cEmail-err" hidden>
                    {t('Write a work email address with an @, like name@company.nl.', 'Vul een zakelijk e-mailadres in met een @, zoals naam@bedrijf.nl.')}
                  </p>
                </div>
                <div className="field">
                  <label htmlFor="cCompany">{t('Company (optional)', 'Bedrijf (optioneel)')}</label>
                  <input id="cCompany" name="company" type="text" autoComplete="organization" maxLength={150} aria-describedby="cCompany-err" />
                  <p className="field__error" id="cCompany-err" hidden></p>
                </div>
                <div className="field">
                  <label htmlFor="cScope">{t('Topic (optional)', 'Onderwerp (optioneel)')}</label>
                  <select id="cScope" name="scope" defaultValue="" aria-describedby="cScope-err">
                    {SCOPES.map(([value, en, nl]) => (
                      <option key={value || 'none'} value={value}>
                        {t(en, nl)}
                      </option>
                    ))}
                  </select>
                  <p className="field__error" id="cScope-err" hidden></p>
                </div>
                <div className="field field--full">
                  <label htmlFor="cMsg">{t('Describe the workflow or bottleneck', 'Welk proces wilt u automatiseren?')}</label>
                  <textarea
                    id="cMsg"
                    name="message"
                    rows={4}
                    required
                    maxLength={5000}
                    placeholder={t(
                      'We receive ~900 supplier invoices monthly as PDFs and reconcile them manually in Exact Online.',
                      'We ontvangen ~900 inkoopfacturen per maand en verwerken die handmatig in Exact Online.'
                    )}
                    aria-describedby="cMsg-err"
                  />
                  <p className="field__error" id="cMsg-err" hidden>
                    {t('Describe the workflow in a sentence or two.', 'Beschrijf het proces in een of twee zinnen.')}
                  </p>
                </div>
                <div className="btn-row">
                  <button className="btn btn--primary" type="submit" disabled={busy} aria-busy={busy || undefined}>
                    {t('Send the message', 'Verstuur het bericht')}
                  </button>
                </div>
                <p className="form__status" role="status" data-form-status ref={statusRef}></p>
                <p className="t-small muted">
                  {t('Your details are used only to reply. ', 'Uw gegevens worden alleen gebruikt om te antwoorden. ')}
                  <a href="/privacy">{t('Privacy statement', 'Privacyverklaring')}</a>
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- next: the line-carries-colour moment, three steps as rows */}
      <section
        className="section ground-inverse fc"
        id="next"
        data-moment="line-carries-colour"
        data-moment-opts='{"from": "base"}'
        aria-labelledby="next-h"
      >
        <div className="wrap">
          <div className="section-head">
            <h2 id="next-h">{t('From your message to a fixed price', 'Van uw bericht naar een vaste prijs')}</h2>
            <p>
              {t(
                'Three steps, in this order. Nothing is built before the scope and the price are on paper.',
                'Drie stappen, in deze volgorde. Er wordt niets gebouwd voordat scope en prijs op papier staan.'
              )}
            </p>
          </div>
          <ol className="rows fc-steps">
            {steps.map(([name, value, line], i) => (
              <li key={name}>
                <span className="rows__name">
                  <span className="fc-steps__n">{String(i + 1).padStart(2, '0')}</span>
                  {name}
                </span>
                <p>{line}</p>
                <span className="rows__value">{value}</span>
              </li>
            ))}
          </ol>
          <a className="link fc-next__link" href="/pre-deployment-checklist">
            {t('Read the launch checklist', 'Lees de livegang-checklist')}
          </a>
        </div>
      </section>
    </Page>
  );
}
