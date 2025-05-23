import { IsOptional, IsString, IsDateString, IsEnum, IsInt } from 'class-validator';
import { Status } from 'src/entities/utils/status.enum';

export class UpdateEpisodeDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsDateString()
  publicReleaseDate?: Date; // Renamed from date

  @IsOptional()
  @IsDateString()
  publishedAt?: Date; // Optional published timestamp

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @IsString()
  coverKey?: string;

  @IsOptional()
  @IsInt()
  categoryId: number;
}
