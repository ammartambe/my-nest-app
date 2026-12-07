
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Teacher } from './entities/teacher.entity.js';
import { User } from '../users/user.entity.js';
import { Course } from '../courses/entities/course.entity.js';

import { TeachersService } from './teachers.service.js';
import { TeachersController } from './teachers.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Teacher, User, Course]),
  ],
  providers: [TeachersService],
  exports: [TeachersService],
  controllers: [TeachersController],
})
export class TeachersModule {}
