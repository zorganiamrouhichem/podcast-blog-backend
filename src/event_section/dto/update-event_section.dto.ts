import { PartialType } from '@nestjs/mapped-types';
import { CreateEventSectionDto } from './create-event_section.dto';

export class UpdateEventSectionDto extends PartialType(CreateEventSectionDto) {}
