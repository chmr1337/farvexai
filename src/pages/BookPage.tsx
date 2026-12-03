import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck2, Clock, Globe2, Video } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { dispatchLead, EMAIL_REGEX } from '../utils/leadSubmit';
import { Accordion, Badge, Button, SectionHeader, SpotlightCard } from '../components/ui/Primitives';

export function BookPage() {
  const { lang } = useApp();
  const isNl = lang === 'nl';
  const renderTsRef = useRef<number>(Date.now());

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [scope, setScope] = useState('Document Vision OCR & Invoice Clearance');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null);

  useEffect(() => {
    document.title = isNl ? 'Plan Technische Briefing | Farvex AI' : 'Book Architecture Briefing | Farvex AI';
  }, [isNl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (cleanName.length < 2) {
      setFeedback({
        tone: 'bad',
        text: isNl ? 'Vul uw volledige naam in (minimaal 2 tekens).' : 'Please enter your full name (at least 2 characters).',
      });
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setFeedback({
        tone: 'bad',
        text: isNl ? 'Controleer uw zakelijk e-mailadres.' : 'Please enter a valid work email address.',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);

    const outcome = await dispatchLead({
      type: 'booking',
      name: cleanName,
      email: cleanEmail,
      company,
      scope,
      message: notes.trim() || (isNl ? 'Briefing aangevraagd. Geen extra notities.' : 'Briefing requested. No further notes.'),
      honeypot,
      renderTs: renderTsRef.current,
    });

    setBusy(false);

    if (outcome.status === 'ok') {
      setName('');
      setEmail('');
      setCompany('');
      setNotes('');
      setFeedback({
        tone: 'ok',
        text: isNl
          ? `Aangevraagd. We mailen binnen één werkdag twee of drie tijdstippen. Referentie: ${outcome.ref}`
          : `Briefing requested. We will send two or three time slots within one working day. Reference: ${outcome.ref}`,
      });
    } else if (outcome.status === 'rate_limited') {
      setFeedback({
        tone: 'warn',
        text: isNl
          ? 'Te veel aanvragen vanaf deze verbinding. Uw gegevens staan lokaal opgeslagen; probeer het over 10 minuten.'
          : 'Too many requests from this connection. Your details are saved locally; retry in 10 minutes.',
      });
    } else if (outcome.status === 'network_error') {
      setFeedback({
        tone: 'bad',
        text: isNl
          ? 'Geen verbinding met de server. Probeer het opnieuw of mail farvexai@gmail.com.'
          : 'Unable to reach the server. Try again or email farvexai@gmail.com.',
      });
    } else {
      setFeedback({
        tone: 'bad',
        text: isNl
          ? 'Aanvraag niet verzonden. Controleer uw gegevens of mail farvexai@gmail.com.'
          : 'Request not accepted. Check your details or email farvexai@gmail.com.',
      });
    }
  }

  const feedbackStyles = {
    ok: 'border-[var(--status-ok)]/40 bg-[var(--status-ok-wash)] text-[var(--status-ok)]',
    warn: 'border-[var(--status-warn)]/40 bg-[var(--status-warn-wash)] text-[var(--status-warn)]',
    bad: 'border-[var(--status-bad)]/40 bg-[var(--status-bad-wash)] text-[var(--status-bad)]',
  };

  const faqs = isNl
    ? [
        { q: 'Wat kost de briefing?', a: 'Niets. Als u wilt bouwen, ontvangt u vooraf een vaste prijs voor een afgebakende eerste oplevering.' },
        { q: 'Wat moeten we voorbereiden?', a: 'Een globaal maandvolume en bij voorkeur één echt voorbeelddocument. Rommelige scans zijn normaal.' },
        { q: 'Hoe snel kunnen we spreken?', a: 'Meestal binnen vijf werkdagen. Geef urgentie aan in de toelichting voor een snellere plek.' },
        { q: 'Wat gebeurt er met wat we delen?', a: 'Alleen de engineers die Farvex runnen zien het. Gegevens blijven in de EU en worden op verzoek gewist.' },
      ]
    : [
        { q: 'What does the 45-minute briefing cost?', a: 'Nothing. If you proceed to production, we quote a fixed price for a scoped MVP build before writing code.' },
        { q: 'Do we need to clean sample documents first?', a: 'No. Bring a rough monthly volume and one real example artifact — messy scans are our baseline.' },
        { q: 'How soon can we meet?', a: 'Usually within five business days, or sooner if marked urgent.' },
        { q: 'Who sees what we submit?', a: 'Only the core engineering leads running Farvex. All telemetry stays in the EU.' },
      ];

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian-grid border-b border-[var(--border-subtle)] py-16 lg:py-24">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--glow-emerald)' }} aria-hidden="true" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <Badge tone="lime" dot>
              {isNl ? '45-MINUTEN ARCHITECTUURCALL' : '45-MINUTE ARCHITECTURE SESSION'}
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.06]">
              {isNl ? 'Vijfenveertig minuten over één kernproces.' : 'Forty-five minutes on one core workflow.'}
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {isNl
                ? 'We brengen het proces, de API-koppelpunten en het financiële rendement in kaart — rechtstreeks met een systems engineer.'
                : 'We audit throughput, API integration boundaries, and ROI math directly with the engineer who would build your pipeline.'}
            </p>

            <div className="flex flex-wrap gap-3 text-xs font-mono text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <Clock className="w-3.5 h-3.5 text-[var(--emerald-text)]" />
                {isNl ? '45 minuten' : '45 minutes'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <Video className="w-3.5 h-3.5 text-[var(--emerald-text)]" />
                {isNl ? 'Video of regio Rotterdam' : 'Video or Rotterdam region'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <Globe2 className="w-3.5 h-3.5 text-[var(--lime-text)]" />
                EN / NL
              </span>
            </div>

            <div className="space-y-3 pt-4">
              {(isNl
                ? [
                    ['01 · U toont het proces', 'Waar documenten binnenkomen en welk ERP of SQL-doel geraakt wordt.'],
                    ['02 · Wij rekenen het door', 'Volume maal verwerkingstijd plus herstelkosten van typefouten.'],
                    ['03 · Eerlijk advies', 'Eén pagina samenvatting met API-koppelingen, menselijke controles en planning.'],
                  ]
                : [
                    ['01 · Walk through one process', 'Where inputs enter and which ERP, CRM, or ledger needs verified output.'],
                    ['02 · Quantify throughput & cost', 'Volume times handling cost plus error rework — verifiable against your logs.'],
                    ['03 · Fixed architecture summary', 'One-page scope covering connectors, approval guardrails, and build schedule.'],
                  ]
              ).map(([title, desc]) => (
                <SpotlightCard key={title}>
                  <div className="p-4 space-y-1">
                    <h2 className="font-display font-bold text-sm text-[var(--emerald-text)]">{title}</h2>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{desc}</p>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-card)]">
            <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)] mb-1">
              {isNl ? 'Kies een tijdvak' : 'Request briefing slots'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              {isNl ? 'Reactie binnen één werkdag met twee of drie voorstellen.' : 'We reply within one business day with two or three time slots.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                <label htmlFor="_farvex_hp_node">Leave empty</label>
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
                  <label htmlFor="bName" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Uw naam' : 'Your name'}
                  </label>
                  <input
                    id="bName"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Willem van Dijk"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bEmail" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Zakelijk e-mailadres' : 'Work email'}
                  </label>
                  <input
                    id="bEmail"
                    type="email"
                    required
                    maxLength={150}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="willem@eurofreight.nl"
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bCompany" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Organisatie' : 'Organization'}
                  </label>
                  <input
                    id="bCompany"
                    type="text"
                    required
                    maxLength={150}
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="EuroFreight N.V."
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bScope" className="block text-xs font-semibold text-[var(--text-primary)]">
                    {isNl ? 'Systeemfocus' : 'Primary system focus'}
                  </label>
                  <select
                    id="bScope"
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    className="w-full h-12 px-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] focus:border-[var(--emerald)] focus:outline-none"
                  >
                    <option value="Document Vision OCR & Invoice Clearance">
                      {isNl ? 'Facturen en documentherkenning' : 'Deterministic Vision OCR & Invoices'}
                    </option>
                    <option value="ERP Workflow Orchestration (Exact / SAP)">
                      {isNl ? 'Workflow-automatisering in Exact / SAP' : 'ERP Workflow Orchestration (Exact / SAP)'}
                    </option>
                    <option value="Autonomous Mission Agent Swarm">
                      {isNl ? 'Bewaakte autonome agents' : 'Guarded Autonomous Agents'}
                    </option>
                    <option value="Predictive Maintenance & Risk Scoring">
                      {isNl ? 'Voorspellingen en risicoscores' : 'Predictive Telemetry & Risk Scoring'}
                    </option>
                    <option value="Private Sovereign Vector RAG Core">
                      {isNl ? 'Privé soevereine RAG zoekfunctie' : 'Private Sovereign Vector RAG'}
                    </option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bNotes" className="block text-xs font-semibold text-[var(--text-primary)]">
                  {isNl ? 'Huidige bottleneck (optioneel)' : 'Operational bottleneck (optional)'}
                </label>
                <textarea
                  id="bNotes"
                  rows={4}
                  maxLength={5000}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={
                    isNl
                      ? 'Ca. 400 inkoopfacturen per maand handmatig naar Exact Online.'
                      : 'Roughly 400 supplier invoices monthly, keyed manually into Exact Online.'
                  }
                  className="w-full p-3.5 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-void)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--emerald)] focus:outline-none"
                />
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth disabled={busy}>
                <CalendarCheck2 className="w-4 h-4" />
                <span>{busy ? (isNl ? 'Versturen…' : 'Submitting…') : isNl ? 'Plan Technische Briefing' : 'Request Architecture Briefing'}</span>
              </Button>

              {feedback && (
                <p role="status" className={`p-3.5 rounded-xl border text-sm font-medium ${feedbackStyles[feedback.tone]}`}>
                  {feedback.text}
                </p>
              )}

              <p className="text-xs text-[var(--text-muted)] text-center pt-1">
                {isNl ? 'Alleen gebruikt om de briefing in te plannen.' : 'Used solely to schedule your briefing.'}{' '}
                <Link to="/privacy" className="text-[var(--emerald-text)] hover:underline">
                  {isNl ? 'Privacyverklaring' : 'Privacy statement'}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-[var(--bg-surface)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <SectionHeader tag="BRIEFING FAQ" title={isNl ? 'Veelgestelde vragen' : 'Common briefing questions'} className="mb-0" />
          </div>
          <div className="lg:col-span-8">
            <Accordion items={faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
