import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MoviesModule } from '../movies/movies.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { RatingRepository } from './rating.repository';
import { RatingsController } from './ratings.controller';
import { RatingsService } from './ratings.service';

@Module({
  imports: [AuthModule, MoviesModule, NotificationsModule],
  controllers: [RatingsController],
  providers: [RatingsService, RatingRepository],
  exports: [RatingRepository],
})
export class RatingsModule {}
