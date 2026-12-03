import React, { useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge, ButtonLink } from '../ui/Primitives';

export function ImpactCalculator() {
  const { lang } = useApp();
  const isNl = lang === 'nl';
  const locale = isNl ? 'nl-NL' : 'en-US';

  const [team, setTeam] = useState(15);
  const [hours, setHours] = useState(18);
  const [rate, setRate] = useState(45);

  // 48 working weeks, 75% repetitive work removed
  const annualHours = Math.round(team * hours * 48 * 0.75);
  const annualSavings = Math.round(annualHours * rate);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-7 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-[var(--emerald-wash)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--emerald-text)]">
              <Calculator className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                {isNl ? 'Operationele Parameters' : 'Operational Parameters'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isNl ? '48 werkweken · 75% autonome afhandeling' : '48 operating weeks · 75% autonomous resolution'}
              </p>
            </div>
          </div>
          <Badge tone="emerald">LIVE MODEL</Badge>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="roiTeamSlider" className="font-semibold text-[var(--text-primary)]">
                {isNl ? 'Medewerkers op repetitieve operatie' : 'Staff on repetitive operations'}
              </label>
              <span className="font-mono text-sm font-semibold px-2.5 py-0.5 rounded-md bg-[var(--emerald-wash)] text-[var(--emerald-text)] tnum">
                {team} {isNl ? 'mensen' : 'people'}
              </span>
            </div>
            <input
              id="roiTeamSlider"
              type="range"
              min={2}
              max={100}
              value={team}
              onChange={(e) => setTeam(Number(e.target.value))}
              className="fx-slider"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="roiHoursSlider" className="font-semibold text-[var(--text-primary)]">
                {isNl ? 'Uren per persoon, per week' : 'Hours each, per week'}
              </label>
              <span className="font-mono text-sm font-semibold px-2.5 py-0.5 rounded-md bg-[var(--emerald-wash)] text-[var(--emerald-text)] tnum">
                {hours} {isNl ? 'uur' : 'hrs'}
              </span>
            </div>
            <input
              id="roiHoursSlider"
              type="range"
              min={5}
              max={40}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="fx-slider"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="roiRateSlider" className="font-semibold text-[var(--text-primary)]">
                {isNl ? 'Volledig belaste kosten per uur' : 'Fully loaded hourly cost'}
              </label>
              <span className="font-mono text-sm font-semibold px-2.5 py-0.5 rounded-md bg-[var(--emerald-wash)] text-[var(--emerald-text)] tnum">
                €{rate} / {isNl ? 'uur' : 'hr'}
              </span>
            </div>
            <input
              id="roiRateSlider"
              type="range"
              min={25}
              max={120}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="fx-slider"
            />
          </div>
        </div>
      </div>

      <div
        aria-live="polite"
        className="lg:col-span-5 rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[#0b1713] via-[#09120f] to-[#060a09] text-[#f2f7f4] p-6 sm:p-8 flex flex-col justify-between shadow-[var(--shadow-card)]"
      >
        <div className="space-y-2">
          <div className="font-mono text-xs uppercase tracking-widest text-[#34d399]">
            {isNl ? 'JAARLIJKS TERUGGEWONNEN' : 'RECOVERED PER YEAR'}
          </div>
          <div className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#bef264] tnum">
            €{annualSavings.toLocaleString(locale)}
          </div>
          <p className="text-sm text-[#9cb3a8] leading-relaxed">
            {isNl
              ? 'Rekent met het vervallen overtypen en het herstelwerk dat het niet langer veroorzaakt.'
              : 'Accounts for manual re-keying eliminated and downstream error rework avoided.'}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-4 my-8 py-6 border-y border-white/10">
          <div>
            <dt className="text-xs font-mono text-[#8ba196] uppercase">
              {isNl ? 'Teruggewonnen uren' : 'Hours returned'}
            </dt>
            <dd className="mt-1 font-display text-2xl font-bold text-white tnum">
              {annualHours.toLocaleString(locale)} {isNl ? 'uur' : 'hrs'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-mono text-[#8ba196] uppercase">
              {isNl ? 'Nauwkeurigheid' : 'Field accuracy'}
            </dt>
            <dd className="mt-1 font-display text-2xl font-bold text-[#34d399] tnum">
              {isNl ? '99,98%' : '99.98%'}
            </dd>
          </div>
        </dl>

        <ButtonLink to="/book" variant="primary" size="lg" fullWidth>
          <span>{isNl ? 'Neem deze cijfers met ons door' : 'Walk through these numbers'}</span>
          <ArrowRight className="w-4 h-4" />
        </ButtonLink>
      </div>
    </div>
  );
}
