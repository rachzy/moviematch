import { http } from '@/shared/lib/http';
import type { Match } from './types';

export async function getAffinity(minSharedMovies: number): Promise<Match[]> {
  const { data } = await http.get<Match[]>('/affinity', {
    params: { minSharedMovies },
  });
  return data;
}
