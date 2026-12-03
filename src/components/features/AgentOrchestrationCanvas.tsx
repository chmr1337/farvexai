import React, { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Cpu, Play, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, Button } from '../ui/Primitives';

const INPUTS = [
  { id: 'invoice', tag: 'PDF', en: 'Invoices & Freight Manifests', nl: 'Facturen & Vrachtbrieven' },
  { id: 'support', tag: 'MAIL', en: 'Escalated Operations Mail', nl: 'Geëscaleerde Supportmail' },
  { id: 'sensors', tag: 'OT', en: 'Sensor & Turbine Telemetry', nl: 'Sensor- & Turbinetelemetrie' },
  { id: 'database', tag: 'SQL', en: 'SQL & Ledger Exports', nl: 'SQL- & Grootboekexports' },
] as const;

const POLICIES = [
  { id: 'checksum', en: 'IBAN + BTW Checksum Gate', nl: 'IBAN + Btw Checksum-poort' },
  { id: 'ceiling', en: 'Approval Ceiling', nl: 'Goedkeuringslimiet' },
  { id: 'strict', en: 'Zero-Guessing Circuit Breaker', nl: 'Nul-gok Circuit Breaker' },
] as const;

const OUTPUTS = [
  { id: 'erp', tag: 'ERP', en: 'Exact Online / SAP S/4HANA', nl: 'Exact Online / SAP S/4HANA' },
  { id: 'crm', tag: 'CRM', en: 'Salesforce / HubSpot', nl: 'Salesforce / HubSpot' },
  { id: 'banking', tag: 'PAY', en: 'SEPA Payout / Stripe', nl: 'SEPA-betaling / Stripe' },
  { id: 'webhook', tag: 'API', en: 'Signed Webhook / Slack', nl: 'Ondertekende Webhook / Slack' },
] as const;

export function AgentOrchestrationCanvas() {
  const { lang } = useApp();
  const isNl = lang === 'nl';

  const [selectedInput, setSelectedInput] = useState<(typeof INPUTS)[number]['id']>('invoice');
  const [selectedPolicy, setSelectedPolicy] = useState<(typeof POLICIES)[number]['id']>('checksum');
  const [selectedOutput, setSelectedOutput] = useState<(typeof OUTPUTS)[number]['id']>('erp');
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [logText, setLogText] = useState<string>('');

  const inputObj = INPUTS.find((i) => i.id === selectedInput)!;
  const policyObj = POLICIES.find((p) => p.id === selectedPolicy)!;
  const outputObj = OUTPUTS.find((o) => o.id === selectedOutput)!;

  useEffect(() => {
    if (phase === 'idle') {
      setLogText(
        isNl
          ? 'Gereed. Kies een invoer, beleidsregel en doelsysteem en start een trace.'
          : 'Idle. Select an inbound stream, guardrail policy, and target ledger to execute a trace.'
      );
    }
  }, [isNl, phase]);

  function runTrace() {
    if (phase === 'running') return;
    setPhase('running');
    setActiveStage(1);
    setLogText(
      isNl
        ? `[01/04 INGEST] TLS 1.3 payload ontvangen van "${inputObj.nl}"...`
        : `[01/04 INGEST] TLS 1.3 payload verified from "${inputObj.en}"...`
    );

    window.setTimeout(() => {
      setActiveStage(2);
      setLogText(
        isNl
          ? `[02/04 PARSE] TensorRT INT8 schema-extractie afgerond (84 ms)...`
          : `[02/04 PARSE] TensorRT INT8 schema extraction complete (84 ms)...`
      );
    }, 260);

    window.setTimeout(() => {
      setActiveStage(3);
      setLogText(
        isNl
          ? `[03/04 GUARDRAIL] Beleid "${policyObj.nl}" gevalideerd (PASS)...`
          : `[03/04 GUARDRAIL] Policy "${policyObj.en}" asserted (PASS)...`
      );
    }, 540);

    window.setTimeout(() => {
      setActiveStage(4);
      setPhase('done');
      const latency = Math.floor(Math.random() * 24 + 88);
      setLogText(
        JSON.stringify(
          {
            status: '200_COMMITTED',
            route: `${selectedInput.toUpperCase()} -> ${selectedPolicy.toUpperCase()} -> ${selectedOutput.toUpperCase()}`,
            checksum: 'CRC32_PASSED',
            two_phase_commit: true,
            latency_ms: latency,
            audit_hash: 'e3b0c44298fc1c14',
          },
          null,
          2
        )
      );
    }, 880);
  }

  const stages = isNl
    ? ['01 Ingest', '02 Extractie', '03 Beleid', '04 Commit']
    : ['01 Ingest', '02 Extract', '03 Policy', '04 Commit'];

  return (
    <div className="rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-5 sm:p-8 shadow-[var(--shadow-card)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Column 1: Inbound Signal */}
        <div className="lg:col-span-3 space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {isNl ? '01 · Invoerstroom' : '01 · Inbound Signal'}
          </div>
          <div className="space-y-2">
            {INPUTS.map((item) => {
              const active = selectedInput === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedInput(item.id);
                    if (phase === 'done') setPhase('idle');
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border text-left text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--emerald-wash)] border-[var(--border-strong)] text-[var(--text-primary)] shadow-[0_0_0_1px_var(--emerald)]'
                      : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-medium)]'
                  }`}
                >
                  <span className="truncate">{item[lang]}</span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-void)] border border-[var(--border-subtle)] text-[var(--emerald-text)] shrink-0">
                    {item.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Runtime Core & Guardrails */}
        <div className="lg:col-span-6 rounded-2xl border border-[var(--border-strong)] bg-[#060a09] text-[#e7f4ee] p-5 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-[#10b981]/15 border border-[#10b981]/40 flex items-center justify-center text-[#34d399]">
                <Cpu className="w-4 h-4" />
              </span>
              <div>
                <div className="font-display font-bold text-sm text-white">Farvex Autonomous Core</div>
                <div className="font-mono text-[11px] text-[#8ba196]">FSM Runtime · EU</div>
              </div>
            </div>

            <Badge
              tone={phase === 'done' ? 'lime' : phase === 'running' ? 'cyan' : 'neutral'}
              dot={phase === 'running'}
            >
              {phase === 'done'
                ? '200 COMMITTED'
                : phase === 'running'
                ? isNl
                  ? 'UITVOEREN'
                  : 'EXECUTING'
                : isNl
                ? 'GEREED'
                : 'IDLE'}
            </Badge>
          </div>

          {/* Guardrail selector */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#9cb3a8] uppercase tracking-wider">
              <ShieldAlert className="w-3.5 h-3.5 text-[#a3e635]" />
              <span>{isNl ? 'Actieve Circuit-Breaker Regel' : 'Active Circuit-Breaker Policy'}</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {POLICIES.map((pol) => {
                const active = selectedPolicy === pol.id;
                return (
                  <button
                    key={pol.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedPolicy(pol.id);
                      if (phase === 'done') setPhase('idle');
                    }}
                    className={`px-3 py-2 min-h-[44px] rounded-lg border text-xs font-medium text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#10b981]/20 border-[#34d399] text-[#bef264]'
                        : 'bg-white/[0.03] border-white/10 text-[#9cb3a8] hover:border-white/25'
                    }`}
                  >
                    {pol[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live animated bus SVG & stage bar */}
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {stages.map((label, idx) => {
                const stageNum = idx + 1;
                const lit = activeStage >= stageNum && phase !== 'idle';
                return (
                  <div
                    key={label}
                    className={`px-2 py-1.5 rounded-lg border font-mono text-[11px] text-center transition-colors ${
                      lit
                        ? 'bg-[#10b981]/20 border-[#34d399]/60 text-[#34d399]'
                        : 'bg-white/[0.02] border-white/10 text-[#6e8277]'
                    }`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            <svg viewBox="0 0 460 56" className="w-full h-12" aria-hidden="true">
              <path
                d="M 10 28 C 110 28, 120 10, 230 10 S 350 28, 450 28"
                fill="none"
                stroke={phase === 'running' ? '#34d399' : 'rgba(52,211,153,0.28)'}
                strokeWidth="2"
                className={phase === 'running' ? 'wire-animate' : ''}
              />
              <path
                d="M 10 28 C 110 28, 120 46, 230 46 S 350 28, 450 28"
                fill="none"
                stroke={phase === 'running' ? '#a3e635' : 'rgba(163,230,53,0.2)'}
                strokeWidth="2"
                className={phase === 'running' ? 'wire-animate' : ''}
              />
              <rect
                x="212"
                y="10"
                width="36"
                height="36"
                rx="8"
                fill="#0b120f"
                stroke={phase === 'done' ? '#a3e635' : '#34d399'}
                strokeWidth="2"
              />
              <circle cx="230" cy="28" r="6" fill={phase === 'done' ? '#a3e635' : '#10b981'} />
            </svg>
          </div>

          <pre className="p-3.5 rounded-xl bg-black/55 border border-white/10 font-mono text-xs leading-relaxed text-[#c6e7d6] overflow-x-auto min-h-[116px] whitespace-pre-wrap">
            {logText}
          </pre>
        </div>

        {/* Column 3: Output Target */}
        <div className="lg:col-span-3 space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            {isNl ? '03 · Doelsysteem' : '03 · Committed Target'}
          </div>
          <div className="space-y-2">
            {OUTPUTS.map((item) => {
              const active = selectedOutput === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedOutput(item.id);
                    if (phase === 'done') setPhase('idle');
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border text-left text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[var(--emerald-wash)] border-[var(--border-strong)] text-[var(--text-primary)] shadow-[0_0_0_1px_var(--emerald)]'
                      : 'bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-medium)]'
                  }`}
                >
                  <span className="truncate">{item[lang]}</span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-void)] border border-[var(--border-subtle)] text-[var(--lime-text)] shrink-0">
                    {item.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer execution bar */}
      <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          {phase === 'done' ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--emerald-text)] shrink-0" />
          ) : (
            <Activity className="w-4 h-4 text-[var(--emerald-text)] shrink-0" />
          )}
          <span>
            <span className="text-[var(--text-muted)]">{isNl ? 'Route:' : 'Route:'}</span>{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              {inputObj[lang]} → {policyObj[lang]} → {outputObj[lang]}
            </strong>
          </span>
        </div>

        <Button onClick={runTrace} disabled={phase === 'running'} variant="primary" size="md">
          <Play className="w-4 h-4" />
          <span>
            {phase === 'running'
              ? isNl
                ? 'Pipeline draait…'
                : 'Executing Trace…'
              : isNl
              ? 'Start Autonome Trace'
              : 'Execute Live Trace'}
          </span>
        </Button>
      </div>
    </div>
  );
}
