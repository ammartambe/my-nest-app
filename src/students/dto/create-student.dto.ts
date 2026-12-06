import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsInt,
  Min,
} from 'class-validator';

export class CreateStudentDto {

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsInt()
  @Min(1)
  age!: number;

  @IsEmail()
  email!: string;

}
