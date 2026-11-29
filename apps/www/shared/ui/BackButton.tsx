'use client';

import { useRouter } from 'next/navigation';

// Volta no histórico do navegador (cai na busca se não houver para onde voltar).
export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="back-btn"
      onClick={() =>
        window.history.length > 1 ? router.back() : router.push('/search')
      }
    >
      ← Voltar
    </button>
  );
}
