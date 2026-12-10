'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu';
import { useEffect, useState } from 'react';
import { NAV } from '@/lib/site';
import { Lockup } from './Logo';

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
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
        <Link href="/" className="pressable mr-auto flex items-center rounded-lg py-1 pr-2" aria-label="Rewind home">
          <Lockup />
        </Link>

        {/* Tablet and up: inline links */}
        <ul className="hidden items-center gap-0.5 sm:flex">
          {NAV.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} label={item.label} active={isActive(item.href)} />
            </li>
          ))}
        </ul>

        {/* Phones: a glass menu that unfolds from its button */}
        <div className="sm:hidden">
          <GlassDropdownMenu over="edge">
            <GlassDropdownMenuTrigger>Menu</GlassDropdownMenuTrigger>
            <GlassDropdownMenuContent>
              {NAV.map((item) => (
                <GlassDropdownMenuItem key={item.href} onSelect={() => router.push(item.href)}>
                  {isActive(item.href) ? '● ' : ''}
                  {item.label}
                </GlassDropdownMenuItem>
              ))}
            </GlassDropdownMenuContent>
          </GlassDropdownMenu>
        </div>
      </nav>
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
