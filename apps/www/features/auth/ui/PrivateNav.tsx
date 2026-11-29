'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogoutButton } from './LogoutButton';

const LINKS = [
  { href: '/matches', label: 'Matches' },
  { href: '/search', label: 'Buscar' },
  { href: '/history', label: 'Histórico' },
  { href: '/profile', label: 'Perfil' },
];

export function PrivateNav() {
  const pathname = usePathname();
  return (
    <header className="topbar">
      <strong>
        Movie<span className="brand-accent">Match</span>
      </strong>
      <LogoutButton />
      <nav aria-label="Principal" className="topnav">
        {LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
