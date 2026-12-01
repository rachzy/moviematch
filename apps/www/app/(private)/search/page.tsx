'use client';

import { useEffect, useState } from 'react';
import type { Movie } from '@/features/movies/types';
import { MovieSearch } from '@/features/movies/ui/MovieSearch';
import { getMyRatingValues } from '@/features/ratings/api';
import { RateMovieModal } from '@/features/ratings/ui/RateMovieModal';

// A busca (movies) e as avaliações (ratings) se encontram aqui: a janela de
// avaliar e as notas do usuário que aparecem nos cartões.
export default function SearchPage() {
  const [rating, setRating] = useState<Movie | null>(null);
  const [mine, setMine] = useState(new Map<number, number>());

  useEffect(() => {
    getMyRatingValues()
      .then(setMine)
      .catch(() => {});
  }, []);

  return (
    <>
      <MovieSearch onRate={setRating} myRatings={mine} />
      <RateMovieModal
        movie={rating}
        onClose={() => setRating(null)}
        onSaved={(id, value) => setMine((m) => new Map(m).set(id, value))}
      />
    </>
  );
}
