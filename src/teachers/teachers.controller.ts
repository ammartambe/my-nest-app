
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

import { TeachersService } from './teachers.service.js';
import { CreateTeacherDto } from './dto/create-teacher.dto.js';
import { UpdateTeacherDto } from './dto/update-teacher.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { UserRole } from '../common/enums/user-role.enum.js';

@ApiTags('Teachers')
@ApiBearerAuth()
@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeachersController {
  constructor(
    private readonly teachersService: TeachersService,
  ) {}

  // CREATE TEACHER - ADMIN ONLY
  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new teacher' })
  @ApiResponse({ status: 201, description: 'Teacher created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teachersService.create(createTeacherDto);
  }

  // GET ALL TEACHERS - ADMIN AND TEACHER
  @Get()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get all teachers' })
  @ApiResponse({ status: 200, description: 'Teachers retrieved successfully' })
  findAll() {
    return this.teachersService.findAll();
  }

  // ASSIGN COURSE TO TEACHER - ADMIN ONLY
  @Post(':teacherId/courses/:courseId')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Assign a course to a teacher' })
  @ApiResponse({ status: 201, description: 'Course assigned successfully' })
  @ApiResponse({ status: 409, description: 'Teacher already assigned to this course' })
  assignCourse(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @Param('courseId', ParseIntPipe) courseId: number,
  ) {
    return this.teachersService.assignCourse(teacherId, courseId);
  }

  // GET TEACHER COURSES - ADMIN AND TEACHER
  @Get(':teacherId/courses')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get courses assigned to a teacher' })
  @ApiResponse({ status: 200, description: 'Teacher courses retrieved successfully' })
  getTeacherCourses(
    @Param('teacherId', ParseIntPipe) teacherId: number,
  ) {
    return this.teachersService.getTeacherCourses(teacherId);
  }

  // GET ONE TEACHER - ADMIN AND TEACHER
  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Get a teacher by ID' })
  @ApiResponse({ status: 200, description: 'Teacher retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Teacher not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.teachersService.findOne(id);
  }

  // UPDATE TEACHER - ADMIN ONLY
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update teacher details' })
  @ApiResponse({ status: 200, description: 'Teacher updated successfully' })
  @ApiResponse({ status: 404, description: 'Teacher not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTeacherDto: UpdateTeacherDto,
  ) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  // DELETE TEACHER - ADMIN ONLY
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a teacher' })
  @ApiResponse({ status: 200, description: 'Teacher deleted successfully' })
  @ApiResponse({ status: 404, description: 'Teacher not found' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.teachersService.remove(id);
  }
}
