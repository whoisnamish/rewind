'use client';

import { useRef, type MouseEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button';
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group';
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';

/**
 * Site-wide wrappers around the liquid-glass kit, so every button on Rewind speaks the same
 * language. The kit's files stay untouched; styling and timing live here.
 */

const TONES = {
  primary: 'bg-[#ffd23f] font-semibold text-[#0a2a66]',
  blue: 'bg-[#0a5bd3] font-semibold text-white',
  neutral: 'font-semibold text-label',
  danger: 'bg-[#ffd23f]/90 font-semibold text-[#0a2a66]',
} as const;

export type GlassTone = keyof typeof TONES;

/**
 * One glass action. The droplet melts into the body on press, then `onPress` runs.
 * Instant actions get a short beat so the melt is seen, and the button resets afterwards.
 */
export function GlassPress({
  children,
  onPress,
  tone = 'primary',
  size = 'md',
  id,
  className = '',
  disabled,
  autoFocus,
  icon,
  hidden,
}: {
  children: ReactNode;
  onPress: () => unknown;
  tone?: GlassTone;
  size?: 'sm' | 'md' | 'lg';
  id?: string;
  className?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  icon?: ReactNode;
  /** Visual only: a link laid over it takes focus and clicks (see GlassLink). */
  hidden?: boolean;
}) {
  return (
    <GlassActionButton
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      id={id}
      size={size}
      material={tone === 'neutral' ? 'clear' : 'tinted'}
      className={`${TONES[tone]} ${className}`}
      disabled={disabled}
      autoFocus={autoFocus}
      icon={icon}
      resetAfter={700}
      onAction={() => new Promise((r) => setTimeout(r, 180)).then(onPress)}
    >
      {children}
    </GlassActionButton>
  );
}

/** A row of choices in one piece of glass. `value` marks the chosen one. */
export function GlassChoices<T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'lg',
  className = '',
}: {
  label: string;
  options: readonly (readonly [T, ReactNode])[];
  value?: T;
  onChange: (v: T) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <GlassButtonGroup aria-label={label} size={size} material="tinted" className={`bg-[#2c2c2e] ${className}`}>
      {options.map(([v, l]) => (
        <GlassButtonGroupItem
          key={v}
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={value === v ? 'font-semibold text-[#ffd23f]' : 'text-label'}
        >
          {l}
        </GlassButtonGroupItem>
      ))}
    </GlassButtonGroup>
  );
}

/** A glass dropdown in place of a native select. */
export function GlassSelect({
  label,
  value,
  options,
  onChange,
  format = (o: string) => o,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  format?: (o: string) => string;
}) {
  return (
    <GlassDropdownMenu over="edge">
      <GlassDropdownMenuTrigger aria-label={`${label}: ${format(value)}`}>
        <span className="text-label-2">{label}:</span> <span className="font-semibold">{format(value)}</span> <span aria-hidden="true">▾</span>
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent>
        {options.map((o) => (
          <GlassDropdownMenuItem key={o} onSelect={() => onChange(o)}>
            {o === value ? '✓ ' : ''}
            {format(o)}
          </GlassDropdownMenuItem>
        ))}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  );
}

/**
 * A real link laid over a glass button. Keyboard focus, screen readers, prefetch, middle-click,
 * Cmd/Ctrl-click and "open in new tab" all see an ordinary <a>. A plain click is handed to the
 * button underneath so the melt still plays before the page turns.
 */
export function LinkOverlay({ href, label, children }: { href: string; label: ReactNode; children: ReactNode }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const external = /^https?:/.test(href);
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    wrap.current?.querySelector('button')?.click();
  };
  const cls = 'absolute inset-0 z-10 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd23f]';
  const inner = <span className="sr-only">{label}</span>;
  return (
    <span ref={wrap} className="relative inline-flex">
      {children}
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls} onClick={onClick}>
          {inner}
        </a>
      ) : (
        <Link href={href} className={cls} onClick={onClick}>
          {inner}
        </Link>
      )}
    </span>
  );
}

/** A glass action that goes to a page. */
export function GlassLink({ href, children, tone = 'primary', size = 'md', className = '' }: { href: string; children: ReactNode; tone?: GlassTone; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const router = useRouter();
  return (
    <LinkOverlay href={href} label={children}>
      <GlassPress hidden tone={tone} size={size} className={className} onPress={() => (/^https?:/.test(href) ? window.open(href, '_blank', 'noopener,noreferrer') : router.push(href))}>
        {children}
      </GlassPress>
    </LinkOverlay>
  );
}
