import { http } from '@/shared/lib/http';
import { getAffinity } from './api';

vi.mock('@/shared/lib/http', () => ({ http: { get: vi.fn() } }));

describe('matches api', () => {
  it('getAffinity faz GET /affinity com minSharedMovies e devolve data', async () => {
    const data = [{ targetUserId: 'u1', username: 'ana' }];
    vi.mocked(http.get).mockResolvedValue({ data });

    await expect(getAffinity(3)).resolves.toEqual(data);
    expect(http.get).toHaveBeenCalledWith('/affinity', {
      params: { minSharedMovies: 3 },
    });
  });

  it('propaga o erro do http', async () => {
    vi.mocked(http.get).mockRejectedValue(new Error('falhou'));

    await expect(getAffinity(1)).rejects.toThrow('falhou');
  });
});
