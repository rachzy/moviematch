import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RatingsController } from './ratings.controller';

const path = (handler: keyof RatingsController) =>
  Reflect.getMetadata('path', RatingsController.prototype[handler]);

describe('RatingsController', () => {
  it('exige login (JwtAuthGuard) em todas as rotas', () => {
    expect(Reflect.getMetadata('__guards__', RatingsController)).toContain(
      JwtAuthGuard,
    );
  });

  // Os handlers leem @Param('id'): sem :id no caminho o ParseIntPipe recebe undefined (400).
  it.each(['get', 'upsert', 'update', 'remove'] as const)(
    '%s usa o caminho movies/:id/rating',
    (handler) => {
      expect(path(handler)).toBe('movies/:id/rating');
    },
  );
});
