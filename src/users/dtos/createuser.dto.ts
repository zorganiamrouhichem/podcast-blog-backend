import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength, IsArray,ArrayNotEmpty,ArrayUnique,IsOptional } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  username: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;


  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsOptional()  // Optional because we can assign a default role (user) if not provided
  roles: string[] = ['user'];
}