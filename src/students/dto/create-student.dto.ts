
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsInt,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateStudentDto {

  @ApiProperty({
    example: 'Ammar',
    description: 'Student full name',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 21,
    description: 'Student age',
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  age!: number;

  @ApiProperty({
    example: 'ammar@example.com',
    description: 'Student email address',
  })
  @IsEmail()
  email!: string;
}
