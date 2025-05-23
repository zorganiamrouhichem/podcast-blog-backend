import { IsString, IsEnum, IsDateString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { Status } from 'src/entities/utils/status.enum';
import { CreateEventSectionDto } from 'src/event_section/dto/create-event_section.dto';

export class CreateEventDto {
  @IsString()
  title: string;

  @IsString()
  slug: string;

  @IsString()
  description: string;

  @IsDateString()
  date: string;

  @IsString()
  eventcoverUrl: string;

  @IsString()
  eventcoverKey: string;

  @IsEnum(Status)
  status: Status;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEventSectionDto)
  sections: CreateEventSectionDto[];
}
