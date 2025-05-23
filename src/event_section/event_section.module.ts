import { Module } from '@nestjs/common';
import { EventSectionService } from './event_section.service';
import { EventSectionController } from './event_section.controller';

@Module({
  controllers: [EventSectionController],
  providers: [EventSectionService],
})
export class EventSectionModule {}
