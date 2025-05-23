import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { PassportModule } from '@nestjs/passport';
import { SessionEntity } from './entities/session.entity';
import { ConfigModule } from '@nestjs/config';
import { UploadEpisodeService } from './upload/upload.service';
import { UploadEpisodeController } from './upload/upload.controller';
import { EpisodeModule } from './episode/episode.module';
import { EpisodeRessourceModule } from './episode-ressource/episode-ressource.module';
import { CategoryModule } from './category/category.module';
import { Category } from './entities/category.entity';
import { Article } from './entities/Article.entity';
import { ArticleModule } from './article/article.module';
import { TemporaryFile } from './entities/temp.entity';
import { ScheduleModule } from '@nestjs/schedule';
import { UploadModule } from './upload/upload.module';
import { Event_Section } from './entities/event_section.entity';
import { Event } from './entities/event.entity';
import { EventModule } from './event/event.module';
import { EventSectionModule } from './event_section/event_section.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { NewsletterModule } from './Newsletter/newsletter.module';


@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true, 
  }),AuthModule, UsersModule,
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: process.env.DB_PORT as any,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      entities: [ SessionEntity, User, Category,Article,Event, Event_Section],
      synchronize: true,
      autoLoadEntities: true,
    }),
    TypeOrmModule.forFeature([SessionEntity,TemporaryFile]),
    PassportModule.register(
      {session: true}
    ),
    EpisodeModule,
    EpisodeRessourceModule,
    CategoryModule,
    ArticleModule,
    ScheduleModule.forRoot(),
    UploadModule,
    EventModule,
    EventSectionModule,
    AnalyticsModule,
    NewsletterModule,
  ],
  controllers: [UploadEpisodeController],
  providers: [UploadEpisodeService],
 
})
export class AppModule {}
