import { MovieHeader } from '@/features/movies/ui/MovieHeader';
import { MovieRating } from '@/features/ratings/ui/MovieRating';
import { BackButton } from '@/shared/ui/BackButton';

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  return (
    <div className="movie-page">
      <BackButton />
      <MovieHeader movieId={id} />
      <MovieRating movieId={id} />
    </div>
  );
}
