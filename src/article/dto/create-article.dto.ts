import { IsEnum, IsNotEmpty, IsString, IsDateString } from 'class-validator';
import { Status } from 'src/entities/utils/status.enum';

export class CreateArticleDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsDateString()
  date: string;

  @IsEnum(Status)
  status: Status;

  @IsNotEmpty()
  categoryId: number;
}
