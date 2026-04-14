import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtStrategy } from './auth/strategy.service';
import { PostModule } from './post/post.module';
import { PrismaModule } from './prisma/prisma.module';
import { MailerModule } from './mailer/mailer.module';

@Module({
  imports: [JwtModule.register({}), PostModule, PrismaModule, MailerModule],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy]
})
export class AppModule {}
