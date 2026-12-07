
import {
  IsString,
  IsInt,
  MinLength,
  MaxLength,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateCourseDto {

  @ApiProperty({
    example: 'Full Stack Development',
    description: 'Course title',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  title!: string;

  @ApiProperty({
    example: 'Learn frontend and backend development',
    description: 'Course description',
    minLength: 10,
  })
  @IsString()
  @MinLength(10)
  description!: string;

  @ApiProperty({
    example: 8,
    description: 'Course duration in months',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  duration!: number;
}
