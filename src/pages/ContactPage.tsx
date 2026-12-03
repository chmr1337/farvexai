import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SITE_INFO } from '../data/siteData';
import { dispatchLead, EMAIL_REGEX } from '../utils/leadSubmit';
import { Badge, Button, ButtonLink, SectionHeader, SpotlightCard } from '../components/ui/Primitives';

export function ContactPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';
  const renderTsRef = useRef<number>(Date.now());

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [scope, setScope] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null);

  useEffect(() => {
    document.title = isNl ? 'Contact | Farvex AI' : 'Contact Engineers | Farvex AI';
  }, [isNl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setFeedback({
        tone: 'bad',
        text: isNl ? 'Vul uw volledige naam in, minimaal twee tekens.' : 'Please enter your full name (at least two characters).',
      });
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFeedback({
        tone: 'bad',
        text: isNl ? 'Vul een geldig zakelijk e-mailadres in.' : 'Please enter a valid work email address.',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);

    const outcome = await dispatchLead({
      type: 'contact',
      name: cleanName,
      email: cleanEmail,
      company,
      scope: scope || 'General Enquiry',
      message,
      honeypot,
      renderTs: renderTsRef.current,
    });

    setBusy(false);

    if (outcome.status === 'ok') {
      setName('');
      setEmail('');
      setCompany('');
      setScope('');
      setMessage('');
      setFeedback({
        tone: 'ok',
        text: isNl
          ? `Bericht verstuurd. Een engineer antwoordt binnen twee werkuren. Referentie: ${outcome.ref}`
          : `Message sent. An engineer replies within two working hours. Reference: ${outcome.ref}`,
      });
    } else if (outcome.status === 'rate_limited') {
      setFeedback({
        tone: 'warn',
        text: isNl
          ? 'Te veel berichten vanaf deze verbinding. Uw bericht is lokaal opgeslagen; probeer het over 10 minuten of mail farvexai@gmail.com.'
          : 'Rate limit exceeded from this connection. Your message is saved locally; retry in 10 minutes or email farvexai@gmail.com.',
      });
    } else if (outcome.status === 'network_error') {
      setFeedback({
        tone: 'bad',
        text: isNl
          ? 'Geen verbinding met de server. Uw bericht is lokaal opgeslagen; mail anders naar farvexai@gmail.com.'
          : 'Could not reach the server. Saved locally; try again or email farvexai@gmail.com.',
      });
    } else {
      setFeedback({
        tone: 'bad',
        text: isNl
          ? 'We konden uw bericht niet versturen. Mail rechtstreeks naar farvexai@gmail.com.'
          : 'Could not transmit your message. Please email farvexai@gmail.com directly.',
      });
    }
  }

  const feedbackStyles = {
    ok: 'border-[var(--status-ok)]/40 bg-[var(--status-ok-wash)] text-[var(--status-ok)]',
    warn: 'border-[var(--status-warn)]/40 bg-[var(--status-warn-wash)] text-[var(--status-warn)]',
    bad: 'border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-[var(--status-bad)]',
  };

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <div className="max-w-3xl space-y-4">
            <Badge tone="emerald" dot>
              {isNl ? 'DIRECTE ENGINEERING-LIJN' : 'DIRECT ENGINEERING UPLINK'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              {isNl ? 'Vertel ons waar uw operatie vastloopt.' : 'Tell us what drains your team’s engineering time.'}
            </h1>
            <p className="text-lg text-[var(--text-secondary)]">
              {isNl
                ? 'U krijgt direct een systems engineer aan de lijn — geen verkoopscript of wachtrij.'
                : 'You speak directly with the engineers who build and run the runtime — never an account manager.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <SpotlightCard>
              <div className="p-6 space-y-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--emerald-text)] uppercase">
                  <Mail className="w-4 h-4" />
                  <span>{isNl ? 'E-mail' : 'Email'}</span>
                </div>
                <a href={`mailto:${SITE_INFO.email}`} className="block font-display font-bold text-xl text-[var(--text-primary)] hover:text-[var(--emerald-text)]">
                  {SITE_INFO.email}
                </a>
                <p className="text-xs text-[var(--text-muted)]">
                  {isNl ? 'Reactie binnen twee werkuren.' : 'Engineer replies within 2 working hours.'}
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <div className="p-6 space-y-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--emerald-text)] uppercase">
                  <Phone className="w-4 h-4" />
                  <span>{isNl ? 'Telefoon' : 'Phone'}</span>
                </div>
                <a href={`tel:${SITE_INFO.phoneHref}`} className="block font-display font-bold text-xl text-[var(--text-primary)] hover:text-[var(--emerald-text)] tnum">
                  {SITE_INFO.phone}
                </a>
                <p className="text-xs text-[var(--text-muted)]">
                  {isNl ? 'Werkdagen 09:00 – 18:00 CET.' : 'Weekdays 09:00 – 18:00 CET.'}
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard>
              <div className="p-6 space-y-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--lime-text)] uppercase">
                  <MapPin className="w-4 h-4" />
                  <span>{isNl ? 'Kantoor & Registratie' : 'Office & Entity'}</span>
                </div>
                <div className="font-display font-bold text-xl text-[var(--text-primary)]">
                  {SITE_INFO.location[lang]}
                </div>
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  KvK {SITE_INFO.kvk} · BTW {SITE_INFO.btw}
                </p>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)] mb-2">
              {isNl ? 'Stuur een technisch bericht' : 'Send an engineering enquiry'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              {isNl ? 'Alle velden behalve bedrijfsnaam zijn verplicht.' : 'Everything except company name is required.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Off-screen honeypot trap — intentionally not display:none */}
              <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                <label htmlFor="_farvex_hp_node">Leave this field empty</label>
                <input
                  id="_farvex_hp_node"
                  name="_farvex_hp_node"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cName" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Volledige naam' : 'Full name'}
                  </label>
                  <input
                    id="cName"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Rostova"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cEmail" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Zakelijk e-mailadres' : 'Work email'}
                  </label>
                  <input
                    id="cEmail"
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@yourcompany.com"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cCompany" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Bedrijf (optioneel)' : 'Company (optional)'}
                  </label>
                  <input
                    id="cCompany"
                    type="text"
                    maxLength={150}
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Rotterdam Logistics BV"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cScope" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Onderwerp' : 'Target system'}
                  </label>
                  <select
                    id="cScope"
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] focus:border-[var(--emerald)] focus:outline-none"
                  >
                    <option value="">{isNl ? 'Kies een onderwerp' : 'Choose a topic'}</option>
                    <option value="Document parsing">{isNl ? 'Documentherkenning' : 'Deterministic Vision OCR'}</option>
                    <option value="Workflow automation">{isNl ? 'Workflow-automatisering' : 'Agentic Workflow Mesh'}</option>
                    <option value="AI agents">{isNl ? 'AI-agents' : 'Guarded Autonomous Agents'}</option>
                    <option value="Forecasting">{isNl ? 'Voorspellingen' : 'Predictive Risk & Telemetry'}</option>
                    <option value="Internal search">{isNl ? 'Interne zoekfunctie' : 'Private Sovereign RAG'}</option>
                    <option value="Something else">{isNl ? 'Iets anders' : 'Custom deployment'}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="cMsg" className="block text-xs font-semibold text-[var(--text-primary)]">
                  {isNl ? 'Welk proces wilt u automatiseren?' : 'Describe the workflow or bottleneck'}
                </label>
                <textarea
                  id="cMsg"
                  required
                  maxLength={5000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    isNl
                      ? 'We ontvangen ~900 inkoopfacturen per maand en verwerken die handmatig in Exact Online.'
                      : 'We receive ~900 supplier invoices monthly as PDFs and reconcile them manually in Exact Online.'
                  }
                  className="w-full p-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <Button type="submit" variant="primary" size="lg" disabled={busy}>
                  <Send className="w-4 h-4" />
                  <span>{busy ? (isNl ? 'Versturen…' : 'Transmitting…') : isNl ? 'Verstuur bericht' : 'Send message'}</span>
                </Button>
                <p className="text-xs text-[var(--text-muted)]">
                  {isNl ? 'Alleen voor uw aanvraag.' : 'Used solely to reply.'}{' '}
                  <Link to="/privacy" className="text-[var(--emerald-text)] hover:underline">
                    {isNl ? 'Privacyverklaring' : 'Privacy policy'}
                  </Link>
                </p>
              </div>

              {feedback && (
                <p role="status" className={`p-3.5 rounded-xl border text-sm font-medium ${feedbackStyles[feedback.tone]}`}>
                  {feedback.text}
                </p>
              )}
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <SectionHeader
              tag={isNl ? 'VERVOLGSTAPPEN' : 'NO SALES SCRIPT'}
              title={isNl ? 'Drie stappen, direct met engineers' : 'Three engineering steps'}
              className="mb-4"
            />
            <ol className="space-y-4">
              {(isNl
                ? [
                    ['01', 'Binnen twee uur antwoord', 'Een engineer leest uw casus en geeft direct aan of automatiseren rendeert.'],
                    ['02', 'Technisch gesprek (30 min)', 'We lopen bronnen, Exact/SAP-koppelingen en maandvolumes door.'],
                    ['03', 'Vaste scope & prijs', 'U ontvangt vooraf een heldere architectuurscope en vaste prijs. Livegang in 2–4 weken.'],
                  ]
                : [
                    ['01', 'Engineer review in 2 hours', 'A systems engineer reads your message and evaluates technical feasibility immediately.'],
                    ['02', '30-minute stack walkthrough', 'We examine incoming artifacts, target APIs (Exact Online, SAP, SQL), and monthly throughput.'],
                    ['03', 'Fixed-price scope', 'You get a written integration blueprint and fixed timeline before any build begins (2–4 weeks).'],
                  ]
              ).map(([num, title, desc]) => (
                <li key={num} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex gap-4">
                  <span className="h-10 w-10 rounded-xl bg-[var(--emerald-wash)] border border-[var(--border-strong)] font-mono text-sm font-bold text-[var(--emerald-text)] flex items-center justify-center shrink-0">
                    {num}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-base text-[var(--text-primary)]">{title}</h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-6 space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">
                {isNl
                  ? 'Liever direct een 45-minuten architectuursessie inplannen?'
                  : 'Prefer to schedule a 45-minute technical briefing directly?'}
              </p>
              <ButtonLink to="/book" variant="outline" size="md">
                {isNl ? 'Plan Technische Briefing' : 'Request Briefing'}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
