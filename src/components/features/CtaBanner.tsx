import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '../ui/Primitives';

export function CtaBanner({
  title,
  lead,
  primaryLabel,
  primaryTo = '/book',
  secondaryLabel,
  secondaryTo = '/case-studies',
}: {
  title: string;
  lead: string;
  primaryLabel: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}) {
  return (
    <section className="py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface-2)] p-8 sm:p-12 lg:p-16">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-25 blur-3xl"
            style={{ background: 'radial-gradient(circle, var(--emerald-bright), transparent 70%)' }}
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] leading-[1.1]">
                {title}
              </h2>
              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">{lead}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <ButtonLink to={primaryTo} variant="primary" size="lg">
                <span>{primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
              {secondaryLabel && (
                <ButtonLink to={secondaryTo} variant="outline" size="lg">
                  {secondaryLabel}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
