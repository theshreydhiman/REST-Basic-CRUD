import { Module } from '@nestjs/common';

import { UsersModule } from './users/users.module';
// import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    UsersModule,
    // MailModule,
  ],
})
export class AppModule {}
