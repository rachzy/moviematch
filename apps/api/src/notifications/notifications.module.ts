import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { MoviesModule } from '../movies/movies.module';
import { NotificationsService } from './notifications.service';

@Module({
  imports: [MoviesModule, MailModule],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
