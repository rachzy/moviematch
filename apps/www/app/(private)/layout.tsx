import { ProtectedRoute } from '@/features/auth/ui/ProtectedRoute';
import { PrivateNav } from '@/features/auth/ui/PrivateNav';

// Tudo dentro de app/(private)/ fica protegido automaticamente.
// O "(private)" é só um agrupamento de pasta: NÃO aparece na URL.
export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <PrivateNav />
      <main className="private-main">{children}</main>
    </ProtectedRoute>
  );
}
