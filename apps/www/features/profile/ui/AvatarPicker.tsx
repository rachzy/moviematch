'use client';

import { useRef, useState } from 'react';

const SIZE = 256;

// Recorta o centro em quadrado, reduz para 256px e devolve um data URL JPEG leve.
async function fileToAvatar(file: File) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  canvas
    .getContext('2d')!
    .drawImage(
      img,
      (img.width - side) / 2,
      (img.height - side) / 2,
      side,
      side,
      0,
      0,
      SIZE,
      SIZE,
    );
  return canvas.toDataURL('image/jpeg', 0.85);
}

type Props = {
  value: string | null;
  name: string;
  onChange: (avatarUrl: string | null) => void;
};

export function AvatarPicker({ value, name, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const showImage = value && value !== failedSrc;

  async function onFile(file?: File) {
    if (!file) return;
    setError(null);
    try {
      onChange(await fileToAvatar(file));
    } catch {
      setError('Escolha um arquivo de imagem válido.');
    }
    if (input.current) input.current.value = '';
  }

  return (
    <div className="avatar-picker">
      <button
        type="button"
        className="avatar"
        aria-label="Alterar foto de perfil"
        onClick={() => input.current?.click()}
      >
        {showImage ? (
          <img
            src={value}
            alt={`Foto de ${name}`}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(value)}
          />
        ) : (
          <span className="avatar-initial">
            {name.charAt(0).toUpperCase() || '?'}
          </span>
        )}
        <span className="avatar-overlay">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
            />
          </svg>
          Alterar foto
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
      {value && (
        <button
          type="button"
          className="btn-link"
          onClick={() => onChange(null)}
        >
          Remover foto
        </button>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
