'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV } from '@/lib/site';
import { Logo } from './Logo';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Close the phone menu whenever the route changes or Escape is pressed.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync menu state to navigation
  useEffect(() => setOpen(false), [pathname]);
  // Transparent over the top of the page; a soft blur once content scrolls under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`site-header sticky top-0 z-40 ${scrolled || open ? 'is-scrolled' : ''}`}>
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[88rem] items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="pressable mr-auto flex items-center gap-2 rounded-lg py-1 pr-2 font-semibold tracking-tight" aria-label="Rewind home">
          <Logo />
          <span className="text-[1.1875rem]">Rewind</span>
        </Link>

        {/* Tablet and up: inline links */}
        <ul className="hidden items-center gap-0.5 sm:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} label={item.label} active={isActive(item.href)} />
            </li>
          ))}
        </ul>

        {/* Phones: a menu button and a drop-down panel */}
        <button
          type="button"
          className="pressable t-subhead flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold sm:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="text-label-2">
            {open ? (
              <path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M3 5h12M3 9h12M3 13h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
          Menu
        </button>
      </nav>
      <ul id="mobile-nav" hidden={!open} className="border-t border-separator px-4 py-2 sm:hidden">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`t-callout flex min-h-12 items-center rounded-xl px-3 ${isActive(item.href) ? 'font-semibold text-accent' : ''}`}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </header>
  );
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`pressable t-subhead block whitespace-nowrap rounded-full px-3 py-1.5 ${
        active ? 'bg-accent-soft font-semibold text-accent' : 'text-label-2 hover:bg-surface-2 hover:text-label'
      }`}
    >
      {label}
    </Link>
  );
}
