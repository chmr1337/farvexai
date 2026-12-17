import { useT } from '../context/AppContext';
import { FarvexMark } from './Brand';

export const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

type Props = {
  /** where the button goes: the booking form's id on /book, else /book */
  href?: string;
};

/** footer.closing on the base ground: close-word (the h2 and the button, then the name across the .wrap)
    over footer-columns (the company line, four columns ordered as the nav, the legal row) */
export function Closing({ href = '/book' }: Props) {
  const { t, lang } = useT();
  const year = new Date().getFullYear();
  const other = lang === 'nl' ? 'en' : 'nl';

  const cols: Array<{ title: string; links: Array<[string, string, Record<string, string>?]> }> = [
    {
      title: 'Agents',
      links: [
        ['/solutions#reading', t('Document reading', 'Documenten lezen')],
        ['/solutions#guarded', t('Guarded agents', 'Bewaakte agents')],
        ['/solutions#search', t('Archive search', 'Archief doorzoeken')],
      ],
    },
    {
      title: t('Architecture', 'Architectuur'),
      links: [
        ['/architecture#layers', t('The five layers', 'De vijf lagen')],
        ['/architecture#guardrails', t('Guardrails', 'Vangrails')],
        ['/architecture#hosting', 'Hosting'],
      ],
    },
    {
      title: t('Security', 'Beveiliging'),
      links: [
        ['/security#controls', t('Controls', 'Maatregelen')],
        ['/security#frameworks', t('Frameworks', 'Kaders')],
        ['/pre-deployment-checklist', t('Launch checklist', 'Livegang-checklist')],
      ],
    },
    {
      title: t('Company', 'Bedrijf'),
      links: [
        ['/case-studies', t('Customers', 'Klanten')],
        ['/contact', 'Contact'],
        ['?lang=' + other, other === 'nl' ? 'Nederlands' : 'English', { lang: other, hrefLang: other }],
      ],
    },
  ];

  return (
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">{t('Map one workflow in a 45-minute briefing', 'Breng één workflow in kaart in 45 minuten')}</h2>
              <p className="t-lead">
                {t(
                  'With a Farvex engineer: your documents, your ledger, the throughput maths and a fixed scope.',
                  'Met een Farvex-engineer: uw documenten, uw grootboek, de doorvoer en een vaste scope.'
                )}
              </p>
            </div>
            <a className="btn btn--primary" href={href}>
              {t('Book a briefing', 'Plan een briefing')}
              {ARROW}
            </a>
          </div>
          <p className="close__word" aria-hidden="true">
            Farvex
          </p>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="/">
                <FarvexMark />
                Farvex
              </a>
              <p className="footer__lede">{t('The AI back office for logistics and finance.', 'De AI-backoffice voor logistiek en finance.')}</p>
            </div>
            {cols.map((c) => (
              <div className="span-2 footer__col" key={c.title}>
                <h3>{c.title}</h3>
                <ul>
                  {c.links.map(([href, label, extra]) => (
                    <li key={href}>
                      <a href={href.startsWith('?') ? (typeof window !== 'undefined' ? window.location.pathname : '/') + href : href} {...(extra || {})}>
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="footer__legal">
            <span className="footer__legal-links">
              <span>&copy; {year} Farvex AI</span>
              <a href="/privacy">Privacy</a>
              <a href="/terms">{t('Terms', 'Voorwaarden')}</a>
              <a href="/cookies">Cookies</a>
              <a href="/dashboard" rel="nofollow">
                {t('Admin', 'Beheer')}
              </a>
            </span>
            <div className="socials"></div>
            <span className="credits">{t('Product names and logos belong to their owners.', 'Productnamen en logo’s zijn van hun eigenaren.')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
