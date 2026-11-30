'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GENRES } from '../genres';
import type { SearchFilters as Filters, Studio } from '../types';
import {
  ActorIcon,
  BuildingIcon,
  ChevronDownIcon,
  CloseIcon,
  TagIcon,
} from './icons';

type Props = {
  value: Filters;
  studios: Studio[];
  onChange: (value: Filters) => void;
};

type MenuProps = {
  icon: ReactNode;
  label: string;
  // Valor escolhido (aparece no botão); null = filtro desligado.
  current: string | null;
  children: (close: () => void) => ReactNode;
};

// Botão que abre um menu; fecha ao clicar fora ou apertar Esc.
function FilterMenu({ icon, label, current, children }: MenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) =>
      !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="filter" ref={ref}>
      <button
        type="button"
        className={current ? 'filter-btn active' : 'filter-btn'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {icon}
        <span>
          {label}
          {current && <b>: {current}</b>}
        </span>
        <ChevronDownIcon size={14} />
      </button>
      {open && (
        <div className="filter-menu" role="group" aria-label={label}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

// Lista de opções em que só uma fica marcada (a primeira desliga o filtro).
function Options<T>({
  items,
  selected,
  label,
  onPick,
}: {
  items: (T | null)[];
  selected: (item: T | null) => boolean;
  label: (item: T | null) => string;
  onPick: (item: T | null) => void;
}) {
  return (
    <ul className="filter-options">
      {items.map((item) => (
        <li key={label(item)}>
          <button
            type="button"
            aria-pressed={selected(item)}
            onClick={() => onPick(item)}
          >
            {label(item)}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ActorForm({
  initial,
  onApply,
}: {
  initial: string;
  onApply: (actor: string | null) => void;
}) {
  const [text, setText] = useState(initial);
  return (
    <form
      className="filter-actor"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(text.trim() || null);
      }}
    >
      <label htmlFor="filter-actor">Nome do ator ou atriz</label>
      <input
        id="filter-actor"
        type="text"
        value={text}
        maxLength={100}
        placeholder="Ex.: Fernanda Montenegro"
        autoFocus
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn btn-primary">
        Aplicar
      </button>
    </form>
  );
}

// Filtros Gênero, Estúdio e Ator (combináveis) e os chips do que está ativo.
export function SearchFilters({ value, studios, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...value, ...patch });
  const chips = [
    value.genre && { key: 'genre', text: value.genre, clear: { genre: null } },
    value.studio && {
      key: 'studio',
      text: value.studio.name,
      clear: { studio: null },
    },
    value.actor && { key: 'actor', text: value.actor, clear: { actor: null } },
  ].filter(Boolean) as { key: string; text: string; clear: Partial<Filters> }[];

  return (
    <div className="search-filters">
      <div className="filter-row">
        <FilterMenu
          icon={<TagIcon size={16} />}
          label="Gênero"
          current={value.genre}
        >
          {(close) => (
            <Options<string>
              items={[null, ...GENRES]}
              selected={(g) => g === value.genre}
              label={(g) => g ?? 'Todos os gêneros'}
              onPick={(genre) => {
                set({ genre });
                close();
              }}
            />
          )}
        </FilterMenu>
        <FilterMenu
          icon={<BuildingIcon size={16} />}
          label="Estúdio"
          current={value.studio?.name ?? null}
        >
          {(close) => (
            <Options<Studio>
              items={[null, ...studios]}
              selected={(s) => (s?.id ?? null) === (value.studio?.id ?? null)}
              label={(s) => s?.name ?? 'Todos os estúdios'}
              onPick={(studio) => {
                set({ studio });
                close();
              }}
            />
          )}
        </FilterMenu>
        <FilterMenu
          icon={<ActorIcon size={16} />}
          label="Ator"
          current={value.actor}
        >
          {(close) => (
            <ActorForm
              initial={value.actor ?? ''}
              onApply={(actor) => {
                set({ actor });
                close();
              }}
            />
          )}
        </FilterMenu>
      </div>

      {chips.length > 0 && (
        <ul className="filter-chips" aria-label="Filtros ativos">
          {chips.map((c) => (
            <li key={c.key}>
              <button
                type="button"
                className="filter-chip"
                aria-label={`Remover filtro ${c.text}`}
                onClick={() => set(c.clear)}
              >
                {c.text} <CloseIcon size={12} />
              </button>
            </li>
          ))}
          {chips.length > 1 && (
            <li>
              <button
                type="button"
                className="filter-clear"
                onClick={() =>
                  onChange({ genre: null, studio: null, actor: null })
                }
              >
                Limpar filtros
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
