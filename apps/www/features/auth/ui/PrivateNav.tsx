'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/shared/ui/Logo';
import { UserMenu } from './UserMenu';

// `also`: outras rotas em que o link fica destacado (a página do filme é parte da busca).
const LINKS = [
  { href: '/matches', label: 'Matches', also: [] },
  { href: '/search', label: 'Buscar', also: ['/movies'] },
  { href: '/history', label: 'Histórico', also: [] },
  { href: '/profile', label: 'Perfil', also: [] },
];

// Topo da área logada: logo, links e o menu da conta (com o "Sair").
export function PrivateNav() {
  const pathname = usePathname();
  return (
    <header className="topbar">
      <Link href="/search" className="topbar-brand" aria-label="MovieMatch">
        <Logo size={24} />
      </Link>
      <nav aria-label="Principal" className="topnav">
        {LINKS.map(({ href, label, also }) => (
          <Link
            key={href}
            href={href}
            aria-current={
              [href, ...also].some((p) => pathname.startsWith(p))
                ? 'page'
                : undefined
            }
          >
            {label}
          </Link>
        ))}
      </nav>
      <UserMenu />
    </header>
  );
}
