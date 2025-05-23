import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';
import * as passport from 'passport';
import { TypeormStore } from 'connect-typeorm';
import { DataSource } from 'typeorm';
import { SessionEntity } from './entities/session.entity';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
const app = await NestFactory.create<NestExpressApplication>(AppModule);
const origins = process.env.CORS_ORIGINS?.split(',').map(origin => origin.trim());
  app.set('trust proxy', 1);
  app.enableCors({
origin: origins,
    methods: 'GET,POST,PUT,PATCH,DELETE', // Allowed HTTP methods
    allowedHeaders: 'Content-Type, Authorization', // Allowed headers
    credentials: true, // Allow cookies or authorization headers
  });
  app.setGlobalPrefix('api');
  const sessionRepository = app.get(DataSource).getRepository(SessionEntity);
  app.use(
    session({
      name: 'session_id',
      secret: 'hichem',
      resave: false,
      saveUninitialized: false,
     cookie: {
       maxAge: 1000 * 60 * 60 * 24, // 24 hours
  secure: false,
 sameSite: 'lax',
 httpOnly: true,
  domain: process.env.COOKIE_DOMAIN,
},
      store: new TypeormStore({
        cleanupLimit: 10, 
        limitSubquery: false, // Number of expired sessions to clean up at a time
        ttl: 86400, 

      }).connect(sessionRepository),
    }),
  )
  app.use(passport.initialize());
  app.use(passport.session());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
