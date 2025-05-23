import { IsString, IsEnum, IsOptional } from 'class-validator';
import { Status } from 'src/entities/utils/status.enum';

export class UpdateEpisodeRessourceDto {
  @IsString()
  content: string;

  @IsEnum(Status)
  @IsOptional() // status is optional, so it doesn't have to be sent every time
  status?: Status;
}
