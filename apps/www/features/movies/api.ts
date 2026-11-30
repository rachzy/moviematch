import { http } from '@/shared/lib/http';
import type {
  Movie,
  MovieDetails,
  Releases,
  SearchParams,
  Studio,
} from './types';

export async function searchMovies(params: SearchParams, signal?: AbortSignal) {
  const { data } = await http.get<Movie[]>('/movies', { params, signal });
  return data;
}

export async function getMovie(id: number) {
  const { data } = await http.get<MovieDetails>(`/movies/${id}`);
  return data;
}

export async function getStudios() {
  const { data } = await http.get<Studio[]>('/movies/studios');
  return data;
}

export async function getReleases() {
  const { data } = await http.get<Releases>('/releases');
  return data;
}
