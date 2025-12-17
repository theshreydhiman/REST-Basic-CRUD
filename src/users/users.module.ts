import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { AuthorizeMiddleware } from '../middleware/authorize.middleware';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [MailModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply AuthMiddleware to users but exclude creating users and login
    consumer
      .apply(AuthMiddleware)
      .exclude(
        { path: 'users', method: RequestMethod.POST }, // create user
        { path: 'users/login', method: RequestMethod.POST }, // login
        { path: '/users/resetPassword/:email', method: RequestMethod.POST }, // reset password
        { path: '/users/verifyResetToken/:token', method: RequestMethod.POST }, // reset password
      )
      .forRoutes('users');

    // Apply AuthorizeMiddleware to sensitive user routes
    consumer
      .apply(AuthorizeMiddleware)
      .forRoutes(
        { path: 'users', method: RequestMethod.GET },
      );
  }
}
