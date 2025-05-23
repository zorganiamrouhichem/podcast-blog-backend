import { IsString, IsNotEmpty, IsInt, IsEnum } from 'class-validator'; // Import class-validator for validation
import { Status } from 'src/entities/utils/status.enum';

export class CreateEpisodeRessourceDto {
  @IsString()
  @IsNotEmpty()
  content: string;  // HTML content or any other information related to the episode

  @IsInt()
  @IsNotEmpty()
  episodeId: number;  

  @IsEnum(Status) // Validate that status is one of the defined values in EpisodeStatus
  status: Status; // Status of the episode (draft or published)

}
