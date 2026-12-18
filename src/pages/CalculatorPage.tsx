import '../styles/pages/calculator.css';
import { useState, type CSSProperties, type FormEvent } from 'react';
import { useT } from '../context/AppContext';
import { Page } from '../site/Shell';
import { Closing, ARROW } from '../site/Closing';
import { useRouteMeta } from '../site/usePageMeta';

/*
  /invoice-cost-calculator. Dealt: hero triptych (the headline, a collage of the calculator's own result cards
  that changes set every 2.8 s, one large button), moment marquee-row (the handling and correction steps one
  invoice can take). The calculator is the old page's: the same six inputs and starting values, the same sums,
  text inputs that take a Dutch decimal comma ("7,5") or a dot, a percentage capped at 100. It runs in the
  browser only: no request, no storage, nothing sent.
*/

type Key = 'volume' | 'minutes' | 'rate' | 'errors' | 'fix' | 'share';
type Values = Record<Key, string>;
type Figures = { time: number; perInvoice: number; perYear: number; hours: number; fixes: number; saving: number; invoices: number };

const START: Values = { volume: '900', minutes: '7', rate: '45', errors: '3', fix: '30', share: '75' };
const KEYS: Key[] = ['volume', 'minutes', 'rate', 'errors', 'fix', 'share'];
const INT: Record<Key, boolean> = { volume: true, minutes: false, rate: false, errors: false, fix: false, share: false };
const PCT: Record<Key, boolean> = { volume: false, minutes: false, rate: false, errors: true, fix: false, share: true };

/** a field's number: spaces, € and % ignored; a whole-number field takes plain digits or thousands
    groups with one separator ("1.200", "1,200"), so "62,5" is an error, never 625; a decimal field reads its
    last comma or dot as the decimal point ("7,5", "7.5"). Anything else, a negative number included, is NaN */
function parse(raw: string, key: Key): number {
  let s = raw.replace(/[\s €%]/g, '');
  if (INT[key]) {
    if (/^\d{1,3}([.,])\d{3}(\1\d{3})*$/.test(s)) s = s.replace(/[.,]/g, '');
    else if (!/^\d+$/.test(s)) return NaN;
  } else {
    const at = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
    if (at >= 0) s = s.slice(0, at).replace(/[.,]/g, '') + '.' + s.slice(at + 1);
  }
  return /^(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : NaN;
}

/** the old page's sums: time = minutes + corrections share × minutes per correction; cost = time ÷ 60 × rate */
function compute(n: Record<Key, number>): Figures {
  const time = n.minutes + (n.errors / 100) * n.fix;
  const perInvoice = (time / 60) * n.rate;
  const invoices = n.volume * 12;
  return {
    time,
    perInvoice,
    perYear: perInvoice * invoices,
    hours: (invoices * time) / 60,
    fixes: ((invoices * (n.errors / 100) * n.fix) / 60) * n.rate,
    saving: perInvoice * invoices * (n.share / 100),
    invoices,
  };
}

const START_FIGURES = compute(Object.fromEntries(KEYS.map((k) => [k, parse(START[k], k)])) as Record<Key, number>);

/** a collage piece's place in percent of the collage (left, top, width, height) */
const at = (l: number, tp: number, w: number, h: number): CSSProperties => ({ left: `${l}%`, top: `${tp}%`, width: `${w}%`, height: `${h}%` });

export function CalculatorPage() {
  const { t, lang } = useT();
  useRouteMeta('/invoice-cost-calculator');
  const [values, setValues] = useState<Values>(START);

  const loc = lang === 'nl' ? 'nl-NL' : 'en-GB';
  const euro = (x: number, digits: number) =>
    new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(x);
  const whole = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(x);
  const one = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 1 }).format(x);

  const fields: Record<Key, { label: string; help: string; mode: 'numeric' | 'decimal' }> = {
    volume: {
      label: t('Invoices per month', 'Facturen per maand'),
      help: t('Supplier invoices your team handles in an ordinary month.', 'Inkoopfacturen die uw team in een gewone maand verwerkt.'),
      mode: 'numeric',
    },
    minutes: {
      label: t('Minutes of handling per invoice', 'Minuten verwerkingstijd per factuur'),
      help: t('Opening, keying in, coding, matching and chasing approval, added together.', 'Openen, overtypen, coderen, matchen en achter goedkeuring aan gaan, bij elkaar opgeteld.'),
      mode: 'decimal',
    },
    rate: {
      label: t('Fully loaded hourly cost (€)', 'Volledig belaste kosten per uur (€)'),
      help: t('Salary plus employer costs, divided by the hours actually worked.', 'Salaris plus werkgeverslasten, gedeeld door de daadwerkelijk gewerkte uren.'),
      mode: 'decimal',
    },
    errors: {
      label: t('Invoices that need a correction (%)', 'Facturen die een correctie nodig hebben (%)'),
      help: t('Wrong amount, wrong cost centre, entered twice, missing order number.', 'Verkeerd bedrag, verkeerde kostenplaats, dubbel ingevoerd, ontbrekend ordernummer.'),
      mode: 'decimal',
    },
    fix: {
      label: t('Minutes to sort out one correction', 'Minuten om één correctie op te lossen'),
      help: t('Finding the cause, contacting the supplier or approver, booking it again.', 'De oorzaak zoeken, leverancier of goedkeurder benaderen, opnieuw boeken.'),
      mode: 'decimal',
    },
    share: {
      label: t('Share you expect to automate (%)', 'Aandeel dat u verwacht te automatiseren (%)'),
      help: t('Your assumption, not a promise. Set it to 0 to see today’s cost only.', 'Uw eigen aanname, geen belofte. Zet het op 0 om alleen de huidige kosten te zien.'),
      mode: 'decimal',
    },
  };

  // each field's number and, when it cannot be used, the reason shown under it
  const numbers = {} as Record<Key, number>;
  const errors = {} as Partial<Record<Key, string>>;
  for (const k of KEYS) {
    const n = parse(values[k], k);
    numbers[k] = n;
    if (Number.isNaN(n))
      errors[k] = INT[k]
        ? t(`Write a whole number, like ${START[k]}.`, `Vul een heel getal in, zoals ${START[k]}.`)
        : t(`Write a number, like ${START[k]}.`, `Vul een getal in, zoals ${START[k]}.`);
    else if (PCT[k] && n > 100) errors[k] = t('Write a percentage from 0 to 100.', 'Vul een percentage van 0 tot 100 in.');
  }
  const ok = KEYS.every((k) => !errors[k]);
  const f = ok ? compute(numbers) : null;
  const dash = '—';

  const s = START_FIGURES;
  const steps = t(
    'Opening the email|Keying in the lines|Coding the cost centre|Matching the order|Chasing approval|Fixing a wrong amount|Undoing a double entry|Finding the order number|Asking the supplier|Booking it again',
    'De mail openen|De regels overtypen|De kostenplaats coderen|De order matchen|Achter akkoord aan|Een verkeerd bedrag herstellen|Een dubbele boeking terugdraaien|Het ordernummer zoeken|De leverancier bellen|Opnieuw boeken'
  ).split('|');

  return (
    <Page closing={<Closing />}>
      {/* ---------------------------------------------------------------- hero: triptych, the calculator's own result cards in the collage */}
      <section className="hero hero--triptych cx" id="cx-hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text grid hero__grid">
            <div className="span-3">
              <h1 id="hero-h">{t('Invoice cost calculator for finance teams', 'Kosten\u00adcalculator voor facturen')}</h1>
              <p className="hero__lead">
                {t(
                  'Enter 6 numbers from your own process to see the cost per invoice and per year. Nothing you type leaves your browser.',
                  'Vul 6 getallen uit uw eigen proces in en zie de kosten per factuur en per jaar. Niets van wat u invult verlaat uw browser.'
                )}
              </p>
            </div>
            <div
              className="ly-collage span-6 start-4"
              role="img"
              aria-label={t(
                `The calculator's results for 900 invoices a month at 7 minutes and €45 an hour: ${euro(s.perInvoice, 2)} per invoice, ${euro(s.perYear, 0)} a year, ${euro(s.fixes, 0)} of it on corrections, and ${euro(s.saving, 0)} a year if 75% is automated.`,
                `De uitkomst van de calculator voor 900 facturen per maand van 7 minuten tegen € 45 per uur: ${euro(s.perInvoice, 2)} per factuur, ${euro(s.perYear, 0)} per jaar, waarvan ${euro(s.fixes, 0)} aan correcties, en ${euro(s.saving, 0)} per jaar bij 75% automatisering.`
              )}
            >
              {/* set 1: today's cost */}
              <div className="ly-collage__set is-on">
                <div className="ly-piece cx-p cx-p--top" style={at(4, 6, 58, 42)}>
                  <span className="cx-p__label">{t('Cost per invoice today', 'Kosten per factuur nu')}</span>
                  <span className="cx-p__num">{euro(s.perInvoice, 2)}</span>
                  <span className="cx-p__sub">{t(`${one(s.time)} minutes at €45 an hour`, `${one(s.time)} minuten tegen € 45 per uur`)}</span>
                  <span className="cx-p__split" aria-hidden="true">
                    <span className="cx-p__track">
                      <i style={{ width: `${(7 / s.time) * 100}%` }} />
                      <i />
                    </span>
                    <span className="cx-p__legend">
                      <span>{t('Handling 7 min', 'Verwerken 7 min')}</span>
                      <span>{t(`Corrections ${one(s.time - 7)} min`, `Correcties ${one(s.time - 7)} min`)}</span>
                    </span>
                  </span>
                </div>
                <div className="ly-piece cx-p" style={at(66, 6, 30, 42)}>
                  <span className="cx-p__label">{t('Hours a year', 'Uren per jaar')}</span>
                  <span className="cx-p__num">{whole(s.hours)}</span>
                  <span className="cx-p__sub">{t(`${whole(s.hours / 12)} a month`, `${whole(s.hours / 12)} per maand`)}</span>
                </div>
                <div className="ly-piece cx-p ground-inverse" style={at(4, 54, 40, 42)}>
                  <span className="cx-p__label">{t('Invoices a month', 'Facturen per maand')}</span>
                  <span className="cx-p__num">900</span>
                  <span className="cx-p__sub">{t(`${whole(s.invoices)} a year`, `${whole(s.invoices)} per jaar`)}</span>
                </div>
                <div className="ly-piece cx-p cx-p--top" style={at(48, 54, 48, 42)}>
                  <span className="cx-p__label">{t('Cost per year', 'Kosten per jaar')}</span>
                  <span className="cx-p__num">{euro(s.perYear, 0)}</span>
                  <span className="cx-p__bars" aria-hidden="true">
                    {[62, 70, 66, 74, 80, 68, 58, 64, 72, 78, 84, 96].map((h, i) => (
                      <i key={i} style={{ height: `${h}%` }} />
                    ))}
                  </span>
                </div>
              </div>
              {/* set 2: the corrections */}
              <div className="ly-collage__set" aria-hidden="true">
                <div className="ly-piece cx-p cx-p--list" style={at(4, 6, 54, 56)}>
                  <span className="cx-p__label">{t('Corrections this month', 'Correcties deze maand')}</span>
                  <ul>
                    <li>
                      <span>{t('Wrong cost centre', 'Verkeerde kostenplaats')}</span>
                      <b>12</b>
                    </li>
                    <li>
                      <span>{t('Order number missing', 'Ordernummer ontbreekt')}</span>
                      <b>9</b>
                    </li>
                    <li>
                      <span>{t('Entered twice', 'Dubbel ingevoerd')}</span>
                      <b>6</b>
                    </li>
                  </ul>
                </div>
                <div className="ly-piece cx-p" style={at(62, 6, 34, 40)}>
                  <span className="cx-p__label">{t('Need a correction', 'Correctie nodig')}</span>
                  <span className="cx-p__num">3%</span>
                </div>
                <div className="ly-piece cx-p ground-inverse" style={at(4, 68, 50, 28)}>
                  <span className="cx-p__label">{t('Minutes per correction', 'Minuten per correctie')}</span>
                  <span className="cx-p__num">30</span>
                </div>
                <div className="ly-piece cx-p cx-p--top" style={at(58, 50, 38, 46)}>
                  <span className="cx-p__label">{t('Corrections a year', 'Correcties per jaar')}</span>
                  <span className="cx-p__num">{euro(s.fixes, 0)}</span>
                  <span className="cx-p__sub">{t(`${Math.round((s.fixes / s.perYear) * 100)}% of the cost per year`, `${Math.round((s.fixes / s.perYear) * 100)}% van de kosten per jaar`)}</span>
                  <span className="cx-p__meter" aria-hidden="true">
                    <i style={{ width: `${(s.fixes / s.perYear) * 100}%` }} />
                  </span>
                </div>
              </div>
              {/* set 3: the saving at the share you set */}
              <div className="ly-collage__set" aria-hidden="true">
                <div className="ly-piece cx-p cx-p--top" style={at(4, 6, 44, 44)}>
                  <span className="cx-p__label">{t('Share you automate', 'Aandeel dat u automatiseert')}</span>
                  <span className="cx-p__num">75%</span>
                  <span className="cx-p__meter" aria-hidden="true">
                    <i style={{ width: '75%' }} />
                  </span>
                </div>
                <div className="ly-piece cx-p ground-inverse" style={at(52, 6, 44, 44)}>
                  <span className="cx-p__label">{t('Time per invoice', 'Tijd per factuur')}</span>
                  <span className="cx-p__num">{t(`${one(s.time)} min`, `${one(s.time)} min`)}</span>
                  <span className="cx-p__sub">{t('corrections included', 'correcties inbegrepen')}</span>
                </div>
                <div className="ly-piece cx-p cx-p--accent" style={at(4, 56, 92, 40)}>
                  <span className="cx-p__label">{t('Possible saving a year at 75%', 'Mogelijke besparing per jaar bij 75%')}</span>
                  <span className="cx-p__num">{euro(s.saving, 0)}</span>
                </div>
              </div>
            </div>
            <div className="span-3 start-10 hero__cta">
              <a className="btn btn--primary" href="#calculator">
                {t('Work out your cost', 'Reken uw kosten uit')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- calculator: six fields, the results beside them */}
      <section className="section cx" id="calculator" style={{ '--hm': 2 } as CSSProperties} aria-labelledby="calculator-h">
        <div className="wrap">
          <div className="grid cx__head">
            <h2 id="calculator-h" className="span-6">
              {t('The calculator: 6 numbers in, your cost out', 'De calculator: 6 getallen erin, uw kosten eruit')}
            </h2>
            <p className="span-5 start-8 muted">
              {t(
                'Start from your own numbers. The sums run in your browser; nothing you type is sent or stored.',
                'Begin met uw eigen cijfers. De berekening gebeurt in uw browser; niets van wat u invult wordt verstuurd of bewaard.'
              )}
            </p>
          </div>
          <div className="grid cx__body">
            <form className="cx-form span-6" noValidate aria-labelledby="calculator-h" onSubmit={(e: FormEvent) => e.preventDefault()}>
              {KEYS.map((k) => {
                const id = `cx-${k}`;
                const err = errors[k];
                return (
                  <div className="field" key={k}>
                    <label htmlFor={id}>{fields[k].label}</label>
                    <input
                      id={id}
                      name={k}
                      type="text"
                      inputMode={fields[k].mode}
                      autoComplete="off"
                      spellCheck={false}
                      value={values[k]}
                      onChange={(e) => {
                        const value = e.currentTarget.value;
                        setValues((old) => ({ ...old, [k]: value }));
                      }}
                      aria-invalid={err ? true : undefined}
                      aria-describedby={err ? `${id}-help ${id}-err` : `${id}-help`}
                    />
                    <div className="cx-note">
                      <p className="cx-help" id={`${id}-help`}>
                        {fields[k].help}
                      </p>
                      <p className="field__error" id={`${id}-err`} hidden={!err}>
                        {err}
                      </p>
                    </div>
                  </div>
                );
              })}
            </form>
            <div className="cx-out span-5 start-8" aria-live="polite">
              <p className="cx-out__label">{t('Cost per invoice today', 'Kosten per factuur nu')}</p>
              <p className="cx-out__big">{f ? euro(f.perInvoice, 2) : dash}</p>
              <p className="cx-out__sub">
                {f
                  ? t(`${one(f.time)} minutes per invoice, corrections included`, `${one(f.time)} minuten per factuur, correcties inbegrepen`)
                  : t('Fix the marked field to see the figures.', 'Verbeter het gemarkeerde veld om de cijfers te zien.')}
              </p>
              <dl className="cx-out__rows">
                <div>
                  <dt>{t('Cost per year', 'Kosten per jaar')}</dt>
                  <dd>{f ? euro(f.perYear, 0) : dash}</dd>
                </div>
                <div>
                  <dt>{t('Hours per year', 'Uren per jaar')}</dt>
                  <dd>{f ? whole(f.hours) : dash}</dd>
                </div>
                <div>
                  <dt>{t('Of which corrections', 'Waarvan correcties')}</dt>
                  <dd>{f ? euro(f.fixes, 0) : dash}</dd>
                </div>
                <div className="cx-out__save">
                  <dt>
                    {t('Possible saving per year at your share', 'Mogelijke besparing per jaar bij uw aandeel')}
                    {f ? ` (${one(numbers.share)}%)` : ''}
                  </dt>
                  <dd>{f ? euro(f.saving, 0) : dash}</dd>
                </div>
              </dl>
              <p className="cx-out__note">{t('Rounded. Based only on the figures you entered.', 'Afgerond. Alleen gebaseerd op de cijfers die u hebt ingevuld.')}</p>
              <a className="link" href="/book">
                {t('Check these numbers in a briefing', 'Toets deze cijfers in een briefing')}
                {ARROW}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- steps: the marquee-row moment, where an invoice's minutes go */}
      <section className="section cx" id="steps" aria-labelledby="steps-h">
        <div className="wrap cx-steps">
          <div className="grid">
            <h2 id="steps-h" className="span-5">
              {t('Where the minutes on one invoice go', 'Waar de minuten van één factuur heen gaan')}
            </h2>
            <p className="t-lead muted span-6 start-7">
              {t(
                'Handling is more than keying in. Count every step an ordinary invoice takes, and every step a wrong one adds.',
                'Verwerken is meer dan overtypen. Tel elke stap van een gewone factuur, en elke stap die een foute erbij geeft.'
              )}
            </p>
          </div>
          <div className="cx-steps__row" data-moment="marquee-row" data-moment-opts='{"speed": 30}'>
            <ul className="mo-mq__track">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
          <div className="grid cx-steps__tips">
            <div className="span-4 stack-2">
              <p className="t-label">{t('Time it', 'Neem de tijd op')}</p>
              <p>
                {t(
                  'Time a colleague on twenty ordinary invoices. Guesses at routine work come out low: the interruptions get forgotten.',
                  'Neem de tijd op bij twintig gewone facturen. Schattingen van routinewerk vallen te laag uit: onderbrekingen worden vergeten.'
                )}
              </p>
            </div>
            <div className="span-4 stack-2">
              <p className="t-label">{t('Count the corrections', 'Tel de correcties')}</p>
              <p>
                {t(
                  'Use your own records: credit notes, rebookings and invoices sent back from approval in the last three months.',
                  'Gebruik uw eigen administratie: creditnota’s, herboekingen en facturen die de afgelopen drie maanden terugkwamen uit de goedkeuring.'
                )}
              </p>
            </div>
            <div className="span-4 stack-2">
              <p className="t-label">{t('Use the loaded cost', 'Gebruik de belaste kosten')}</p>
              <p>
                {t(
                  'Not the gross salary: holiday pay, pension, social charges and office costs all belong in the hourly figure.',
                  'Niet het brutosalaris: vakantiegeld, pensioen, sociale lasten en kantoorkosten horen allemaal in het uurbedrag.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- method: the four sums, the worked example, what is left out */}
      <section className="section ground-surface cx" id="method" aria-labelledby="method-h">
        <div className="wrap">
          <div className="grid cx-method">
            <div className="span-5 stack-4">
              <h2 id="method-h">{t('How the calculator works it out', 'Zo rekent de calculator het uit')}</h2>
              <p className="muted">
                {t(
                  'Four lines of arithmetic, the same as a spreadsheet would use. Check them against your own.',
                  'Vier regels rekenwerk, dezelfde als in een spreadsheet. Leg ze naast uw eigen berekening.'
                )}
              </p>
              <a className="link" href="/glossary#straight-through-processing">
                {t('Read the glossary', 'Lees de begrippenlijst')}
                {ARROW}
              </a>
            </div>
            <div className="span-6 start-7 cx-method__sums">
              <ol className="cx-sums">
                <li>{t('Time per invoice = handling minutes + (correction share × minutes per correction)', 'Tijd per factuur = verwerkingsminuten + (aandeel correcties × minuten per correctie)')}</li>
                <li>{t('Cost per invoice = time per invoice ÷ 60 × hourly cost', 'Kosten per factuur = tijd per factuur ÷ 60 × kosten per uur')}</li>
                <li>{t('Cost per year = cost per invoice × invoices per month × 12', 'Kosten per jaar = kosten per factuur × facturen per maand × 12')}</li>
                <li>{t('Possible saving = cost per year × the share you expect to automate', 'Mogelijke besparing = kosten per jaar × het aandeel dat u verwacht te automatiseren')}</li>
              </ol>
              <div className="cx-example">
                <p className="t-label">{t('Worked example, starting values', 'Rekenvoorbeeld, beginwaarden')}</p>
                <p>
                  {t(
                    '7 + (3% × 30) = 7.9 minutes per invoice. 7.9 ÷ 60 × €45 = €5.925, about €5.93 per invoice. €5.925 × 900 × 12 = €63,990 a year.',
                    '7 + (3% × 30) = 7,9 minuten per factuur. 7,9 ÷ 60 × € 45 = € 5,925, afgerond € 5,93 per factuur. € 5,925 × 900 × 12 = € 63.990 per jaar.'
                  )}
                </p>
              </div>
              <div className="cx-left">
                <h3>{t('What the calculator leaves out', 'Wat de calculator niet meeneemt')}</h3>
                <p>
                  {t(
                    'Missed early-payment discounts, late-payment interest, duplicate payments never recovered, and overtime at month-end close. None of it is in the figure, so treat it as a floor, not a ceiling.',
                    'Gemiste kortingen voor vroege betaling, rente bij te late betaling, dubbele betalingen die nooit terugkomen en overwerk rond de maandafsluiting. Niets daarvan zit in het bedrag; zie het als een ondergrens, niet als een bovengrens.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}
