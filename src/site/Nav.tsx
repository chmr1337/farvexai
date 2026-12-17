import { useLocation } from 'react-router-dom';
import { useT } from '../context/AppContext';
import { NavLogo } from './Brand';

const CHEV = (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** nav-centre: the logo on the left line, five words in the middle, the main action on the right line.
    Agents opens a small menu of plain columns (nav-mega's small menus, no card). */
export function Nav() {
  const { t, lang } = useT();
  const { pathname } = useLocation();
  const here = pathname.replace(/\/+$/, '') || '/';
  const current = (path: string) => (here === path ? { 'aria-current': 'page' as const } : {});
  const other = lang === 'nl' ? 'en' : 'nl';

  const cols: Array<{ label: string; links: Array<[string, string, string]> }> = [
    {
      label: t('Documents', 'Documenten'),
      links: [
        ['/solutions#reading', t('Document reading', 'Documenten lezen'), t('Invoices, freight, customs', 'Facturen, vracht, douane')],
        ['/solutions#workflows', t('Workflow agents', 'Workflow-agents'), t('From mailbox to ledger', 'Van mailbox naar grootboek')],
      ],
    },
    {
      label: t('Control', 'Controle'),
      links: [
        ['/solutions#guarded', t('Guarded agents', 'Bewaakte agents'), t('Stop at your approval limits', 'Stoppen bij uw limieten')],
        ['/solutions#risk', t('Risk scoring', 'Risicoscores'), t('Scores payments in under 50 ms', 'Scoort betalingen onder 50 ms')],
      ],
    },
    {
      label: t('Knowledge', 'Kennis'),
      links: [
        ['/solutions#search', t('Archive search', 'Archief doorzoeken'), t('Answers with the source page', 'Antwoord met bronpagina')],
        ['/solutions#monitoring', t('Monitoring', 'Monitoring'), t('Watches drift and latency 24/7', 'Bewaakt drift en latency 24/7')],
      ],
    },
  ];

  return (
    <header className="nav nav--centre">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#main">
          {t('Skip to content', 'Naar de inhoud')}
        </a>
        <NavLogo />
        <nav className="nav__links" aria-label={t('Main', 'Hoofdmenu')}>
          <div className="nav__item">
            <a className="nav__link" href="/solutions" {...current('/solutions')}>
              Agents {CHEV}
            </a>
            <div className="nav__menu">
              <div className="wrap grid">
                {cols.map((c) => (
                  <div className="menu-col span-3" key={c.label}>
                    <p className="t-label">{c.label}</p>
                    {c.links.map(([href, name, line]) => (
                      <a href={href} key={href}>
                        {name}
                        <span>{line}</span>
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="/architecture" {...current('/architecture')}>
              {t('Architecture', 'Architectuur')}
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="/case-studies" {...current('/case-studies')}>
              {t('Customers', 'Klanten')}
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="/security" {...current('/security')}>
              {t('Security', 'Beveiliging')}
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="/contact" {...current('/contact')}>
              Contact
            </a>
          </div>
        </nav>
        <div className="nav__actions">
          <a
            className="nav__link nav__lang"
            href={`${here}?lang=${other}`}
            lang={other}
            hrefLang={other}
            aria-label={other === 'nl' ? 'Nederlands (NL)' : 'English (EN)'}
          >
            {other.toUpperCase()}
          </a>
          <a className="btn btn--primary" href="/book">
            {t('Book a briefing', 'Plan een briefing')}
          </a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label={t('Menu', 'Menu')}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
}
