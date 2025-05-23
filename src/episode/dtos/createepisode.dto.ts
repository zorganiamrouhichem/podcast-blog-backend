import { IsString, IsNotEmpty, IsUrl, IsDate, IsEnum, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { Status } from 'src/entities/utils/status.enum';

export class CreateEpisodeDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDate()
  @Type(() => Date)
  publicReleaseDate: Date; // Shown to users

  @IsDate()
  @Type(() => Date)
  publishedAt: Date; // Internal CMS logic

  @IsString()
  @IsNotEmpty()
  fileUrl: string;

  @IsString()
  @IsNotEmpty()
  fileKey: string;

  @IsString()
  @IsNotEmpty()
  coverUrl: string;

  @IsString()
  @IsNotEmpty()
  coverKey: string;

  @IsEnum(Status)
  status: Status;

  @IsNotEmpty()
  @IsInt()
  categoryId: number;
}
