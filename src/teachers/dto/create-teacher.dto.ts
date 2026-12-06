
import {
  IsInt,
  IsString,
  IsPositive,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateTeacherDto {
  @IsInt()
  @IsPositive()
  userId!: number;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  department!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  qualification!: string;

  @IsInt()
  @IsPositive()
  experience!: number;
}
