import { IsString, IsInt, IsBoolean, IsEnum } from 'class-validator';



export class CreateEventSectionDto {
  @IsString()
  section_title: string;

  @IsString()
  section_content: string;

  @IsInt()
  position: number;



 
}
