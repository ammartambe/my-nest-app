
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';

import { StudentsService } from './students.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { UserRole } from '../common/enums/user-role.enum.js';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  // ADMIN ONLY: CREATE STUDENT
  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  // ADMIN AND STUDENT: VIEW ALL STUDENTS
  @Get()
 @Roles(UserRole.ADMIN, UserRole.TEACHER)
  findAll() {
    return this.studentsService.findAll();
  }

  // ADMIN AND STUDENT: VIEW ONE STUDENT
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.STUDENT)
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(Number(id));
  }

  // ADMIN ONLY: UPDATE STUDENT
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.update(
      Number(id),
      updateStudentDto,
    );
  }

  // ADMIN ONLY: DELETE STUDENT
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.studentsService.remove(Number(id));
  }
}
