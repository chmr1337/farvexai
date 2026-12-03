import React, { useState } from 'react';
import { FileText, MailWarning, Radio } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, CodeTerminal } from '../ui/Primitives';

interface Scenario {
  id: 'invoice' | 'support' | 'sensor';
  tabEn: string;
  tabNl: string;
  docTitle: string;
  badgeText: string;
  icon: React.ReactNode;
  rows: [string, string][];
  footnote: string;
  latencyText: string;
  json: Record<string, unknown>;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'invoice',
    tabEn: 'Freight Bill',
    tabNl: 'Vrachtfactuur',
    docTitle: 'International freight bill #FX-9842',
    badgeText: 'PDF · 300 DPI',
    icon: <FileText className="w-4 h-4" />,
    rows: [
      ['Consignor', 'Global Logistics B.V.'],
      ['Destination', 'Port of Rotterdam Terminal 4'],
      ['Gross payload', '18,400 kg'],
      ['Declared total', '€24,800.00 ex. BTW'],
      ['IBAN', 'NL44RABO0318924011'],
      ['Tariff HS-code', 'HS-8471.50'],
    ],
    footnote: 'Signed by Arthur Pendelton · recorded 2026-08-26',
    latencyText: '94 ms · deterministic IBAN & ledger verification',
    json: {
      status: 'PARSED_SUCCESS',
      entities: {
        consignor: 'Global Logistics B.V.',
        destination: 'Port of Rotterdam Terminal 4',
        gross_weight_kg: 18400,
        declared_value: { currency: 'EUR', amount: 24800.0 },
        iban_checksum: 'VERIFIED_VALID_DUTCH_BANK',
        tariff_code: 'HS-8471.50',
      },
      erp_routing: { target_ledger: '7100_FREIGHT_TRANSIT', cleared_automatically: true },
      confidence_score: 0.9998,
      latency_ms: 94,
    },
  },
  {
    id: 'support',
    tabEn: 'Customs Ticket',
    tabNl: 'Douaneticket',
    docTitle: 'Escalation ticket #TK-802',
    badgeText: 'INBOUND SSO',
    icon: <MailWarning className="w-4 h-4" />,
    rows: [
      ['Sender', 'VanderBilt Marine Operations'],
      ['Priority', 'P1, logistics delay'],
      ['Message', 'Vessel Amsterdam-04 customs documents missing bill of lading. Needs tax exemption re-issue.'],
      ['Action required', 'Generate NL customs Annex 4'],
    ],
    footnote: 'Authenticated via corporate SSO key #SSO-4921',
    latencyText: '1.4 s · resolved by customs_agent_03',
    json: {
      status: 'DISPATCH_EXECUTED',
      sentiment: 'HIGH_URGENCY',
      entities: {
        client: 'VanderBilt Marine Operations',
        vessel_id: 'Amsterdam-04',
        issue_category: 'CUSTOMS_DOCUMENTATION_TAX',
        automated_action: 'ANNEX_4_TAX_EXEMPTION_GENERATED',
      },
      assigned_agent: 'customs_agent_03',
      resolution_time_sec: 1.4,
      confidence_score: 0.9994,
    },
  },
  {
    id: 'sensor',
    tabEn: 'Turbine Telemetry',
    tabNl: 'Turbinetelemetrie',
    docTitle: 'Turbine telemetry #TB-44',
    badgeText: 'TLS 1.3 STREAM',
    icon: <Radio className="w-4 h-4" />,
    rows: [
      ['Sensor node', 'Rotterdam Refinery Unit 02'],
      ['Core temperature', '86.4 °C (limit 75.0 °C)'],
      ['Vibration', '4.92 G at 3400 RPM'],
      ['Fault vector', 'BEARING_THERMAL_SPIKE'],
      ['Automatic response', 'Throttled RPM to 45%'],
    ],
    footnote: 'Stream encrypted with TLS 1.3 · Perfect Forward Secrecy',
    latencyText: '48 ms · hardware safeguard triggered',
    json: {
      status: 'ANOMALY_NEUTRALIZED',
      severity: 'CRITICAL_WARNING',
      sensor_id: 'TB-44_ROTT_UNIT_02',
      metrics: { temperature_celsius: 86.4, vibration_g: 4.92, status: 'AUTO_STABILIZED' },
      automated_response: [
        'Throttled fuel injection to 45%',
        'Created maintenance ticket #WO-8910',
        'Notified the chief engineer',
      ],
      latency_ms: 48,
    },
  },
];

export function DocumentIntelligenceLab() {
  const { lang } = useApp();
  const [activeId, setActiveId] = useState<Scenario['id']>('invoice');
  const scenario = SCENARIOS.find((s) => s.id === activeId)!;

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label={lang === 'nl' ? 'Documenttype' : 'Document artifact type'}
        className="inline-flex flex-wrap gap-2 p-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        {SCENARIOS.map((sc) => {
          const active = sc.id === activeId;
          return (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(sc.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--emerald)] text-[var(--emerald-ink)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]'
              }`}
            >
              {sc.icon}
              <span>{lang === 'nl' ? sc.tabNl : sc.tabEn}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between shadow-[var(--shadow-card)]">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[var(--border-subtle)]">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">{scenario.docTitle}</h3>
              <Badge tone="neutral">{scenario.badgeText}</Badge>
            </div>

            <dl className="space-y-3.5">
              {scenario.rows.map(([k, v]) => (
                <div key={k} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-sm">
                  <dt className="text-[var(--text-muted)] font-medium shrink-0">{k}</dt>
                  <dd className="font-mono text-xs sm:text-[13px] px-2.5 py-1 rounded-md bg-[var(--emerald-wash)] border border-[var(--border-strong)] text-[var(--emerald-text)] sm:text-right break-words">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <p className="mt-6 pt-4 border-t border-[var(--border-subtle)] font-mono text-xs text-[var(--text-muted)]">
            {scenario.footnote}
          </p>
        </div>

        <div className="lg:col-span-7">
          <CodeTerminal
            title={lang === 'nl' ? 'Gevalideerde JSON-uitvoer' : 'Schema-Verified JSON Output'}
            statusLabel="200 OK"
            statusTone="lime"
            code={JSON.stringify(scenario.json, null, 2)}
            footerText={scenario.latencyText}
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
