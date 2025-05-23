import { Module } from '@nestjs/common';
import { EventService } from './event.service';
import { EventController } from './event.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Event_Section } from 'src/entities/event_section.entity';
import { Event } from 'src/entities/event.entity';
import { TemporaryFile } from 'src/entities/temp.entity';
import { UploadEpisodeService } from 'src/upload/upload.service';
import { PublicEventController } from './public-event.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Event, Event_Section,TemporaryFile])],
  controllers: [EventController,PublicEventController],
  providers: [EventService,UploadEpisodeService],
})
export class EventModule {}
