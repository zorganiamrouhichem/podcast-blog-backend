import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from 'src/users/users.service';
import { LocalStrategy } from './local.strategy';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { SessionSerializer } from './SessionSerializer';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [AuthService, {
    provide: 'user_service',
    useClass: UsersService,
  }, LocalStrategy, SessionSerializer],
  controllers: [AuthController]
})
export class AuthModule {}
