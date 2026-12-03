import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--emerald)] text-[var(--emerald-ink)] border border-[var(--emerald)] hover:bg-[var(--emerald-bright)] hover:border-[var(--emerald-bright)] hover:text-[#03150e] shadow-[0_0_24px_-6px_var(--emerald)]',
  secondary:
    'bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-medium)] hover:bg-[var(--bg-surface-3)] hover:border-[var(--border-strong)]',
  outline:
    'bg-transparent text-[var(--text-primary)] border border-[var(--border-medium)] hover:border-[var(--emerald)] hover:text-[var(--emerald-text)] hover:bg-[var(--emerald-wash)]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]',
  danger:
    'bg-[var(--status-bad-wash)] text-[var(--status-bad)] border border-[var(--status-bad)]/40 hover:bg-[var(--status-bad)] hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 text-sm rounded-lg gap-1.5',
  md: 'min-h-[44px] px-5 text-sm rounded-xl gap-2',
  lg: 'min-h-[50px] px-6 text-base rounded-xl gap-2.5',
};

const BASE_BTN =
  'inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap select-none disabled:opacity-50 disabled:cursor-not-allowed active:translate-y-px';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${BASE_BTN} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
}: ButtonLinkProps) {
  const classes = `${BASE_BTN} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`;
  if (to.startsWith('http') || to.startsWith('mailto:') || to.startsWith('tel:')) {
    return (
      <a href={to} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} className={classes}>
      {children}
    </Link>
  );
}

export type BadgeTone = 'emerald' | 'lime' | 'cyan' | 'neutral' | 'warn' | 'bad';

const BADGE_CLASSES: Record<BadgeTone, string> = {
  emerald: 'bg-[var(--emerald-wash)] text-[var(--emerald-text)] border-[var(--border-strong)]',
  lime: 'bg-[var(--lime-wash)] text-[var(--lime-text)] border-[var(--lime)]/40',
  cyan: 'bg-[var(--cyan-wash)] text-[var(--cyan)] border-[var(--cyan)]/40',
  neutral: 'bg-[var(--bg-surface-2)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  warn: 'bg-[var(--status-warn-wash)] text-[var(--status-warn)] border-[var(--status-warn)]/40',
  bad: 'bg-[var(--status-bad-wash)] text-[var(--status-bad)] border-[var(--status-bad)]/40',
};

export function Badge({
  tone = 'emerald',
  dot = false,
  className = '',
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-mono text-[11px] font-medium tracking-wide whitespace-nowrap ${BADGE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function SectionHeader({
  tag,
  title,
  lead,
  rightSlot,
  className = '',
}: {
  tag?: string;
  title: string;
  lead?: string;
  rightSlot?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 ${className}`}>
      <div className="max-w-3xl space-y-3">
        {tag && (
          <div className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-widest uppercase text-[var(--emerald-text)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--lime)]" aria-hidden="true" />
            <span>{tag}</span>
          </div>
        )}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.08] text-[var(--text-primary)]">
          {title}
        </h2>
        {lead && <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">{lead}</p>}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function SpotlightCard({
  children,
  className = '',
  featured = false,
}: {
  children: React.ReactNode;
  className?: string;
  featured?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden rounded-2xl border transition-colors duration-200 ${
        featured
          ? 'bg-[var(--bg-surface-2)] border-[var(--border-strong)]'
          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
      } shadow-[var(--shadow-card)] ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(16, 185, 129, 0.13), transparent 65%)',
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export function MetricCounter({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
}: {
  value: number | string;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const { lang } = useApp();
  const isNum = typeof value === 'number';
  const [display, setDisplay] = useState<number>(isNum ? value : 0);
  const elRef = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    if (!isNum || animatedRef.current) return;
    const node = elRef.current;
    if (!node) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || !('IntersectionObserver' in window)) {
      setDisplay(value);
      animatedRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        animatedRef.current = true;
        const start = performance.now();
        const dur = 900;
        const tick = (now: number) => {
          const p = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplay(value * eased);
          if (p < 1) requestAnimationFrame(tick);
          else setDisplay(value);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isNum, value]);

  if (!isNum) {
    return (
      <span ref={elRef} className="tnum">
        {value}
      </span>
    );
  }

  const locale = lang === 'nl' ? 'nl-NL' : 'en-US';
  const formatted = display.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span ref={elRef} className="tnum">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function CodeTerminal({
  title,
  statusLabel = '200 OK',
  statusTone = 'emerald',
  code,
  footerText,
  className = '',
}: {
  title: string;
  statusLabel?: string;
  statusTone?: BadgeTone;
  code: string;
  footerText?: string;
  className?: string;
}) {
  const { lang } = useApp();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div
      className={`rounded-2xl border border-[var(--border-medium)] bg-[#060a09] text-[#e8f2ed] overflow-hidden shadow-[var(--shadow-card)] ${className}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#0b120f]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]/80" />
          </div>
          <span className="font-mono text-xs text-[#9cb3a8] truncate">{title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge tone={statusTone}>{statusLabel}</Badge>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/15 text-xs font-mono text-[#cbe0d5] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label={copied ? 'Copied' : 'Copy payload'}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#34d399]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? (lang === 'nl' ? 'Gekopieerd' : 'Copied') : lang === 'nl' ? 'Kopieer' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <pre className="p-5 overflow-x-auto font-mono text-[13px] leading-relaxed text-[#d7ebe1] whitespace-pre">
        <code>{code}</code>
      </pre>

      {footerText && (
        <div className="px-4 py-2.5 border-t border-white/10 bg-[#090f0d] font-mono text-xs text-[#8ba196] flex items-center justify-between">
          <span>{footerText}</span>
          <span className="text-[#34d399]">SHA-256 VERIFIED</span>
        </div>
      )}
    </div>
  );
}

export function Accordion({
  items,
}: {
  items: { q: string; a: string; linkLabel?: string; linkTo?: string }[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="py-1">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full flex items-center justify-between gap-6 py-5 text-left cursor-pointer group"
            >
              <span className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--emerald-text)] transition-colors">
                {item.q}
              </span>
              <span
                className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-200 ${
                  isOpen
                    ? 'bg-[var(--emerald)] text-[var(--emerald-ink)] border-[var(--emerald)] rotate-45'
                    : 'bg-[var(--bg-surface-2)] text-[var(--text-primary)] border-[var(--border-medium)]'
                }`}
                aria-hidden="true"
              >
                <Plus className="w-4 h-4" />
              </span>
            </button>
            <div
              className={`grid transition-all duration-200 ease-out ${
                isOpen ? 'grid-rows-[1fr] pb-5 opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-[var(--text-secondary)] leading-relaxed max-w-2xl">{item.a}</p>
                {item.linkLabel && item.linkTo && (
                  <p className="mt-3">
                    <Link
                      to={item.linkTo}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--emerald-text)] hover:underline underline-offset-4"
                    >
                      {item.linkLabel} →
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
