
import {
  IsInt,
  IsString,
  IsPositive,
  MinLength,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateTeacherDto {

  @ApiProperty({
    example: 2,
    description: 'ID of the existing user account linked to this teacher',
    minimum: 1,
  })
  @IsInt()
  @IsPositive()
  userId!: number;

  @ApiProperty({
    example: 'Computer Science',
    description: 'Teacher department',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  department!: string;

  @ApiProperty({
    example: 'MCA',
    description: 'Teacher educational qualification',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  qualification!: string;

  @ApiProperty({
    example: 3,
    description: 'Teacher years of experience',
    minimum: 1,
  })
  @IsInt()
  @IsPositive()
  experience!: number;
}
