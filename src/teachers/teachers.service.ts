
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Teacher } from './entities/teacher.entity.js';
import { User } from '../users/user.entity.js';
import { Course } from '../courses/entities/course.entity.js';

import { CreateTeacherDto } from './dto/create-teacher.dto.js';
import { UpdateTeacherDto } from './dto/update-teacher.dto.js';

@Injectable()
export class TeachersService {
  constructor(
    @InjectRepository(Teacher)
    private readonly teacherRepository: Repository<Teacher>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  // CREATE TEACHER
  async create(createTeacherDto: CreateTeacherDto) {
    const user = await this.userRepository.findOne({
      where: { id: createTeacherDto.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingTeacher = await this.teacherRepository.findOne({
      where: { user: { id: createTeacherDto.userId } },
    });

    if (existingTeacher) {
      throw new ConflictException('Teacher profile already exists');
    }

    const teacher = this.teacherRepository.create({
      department: createTeacherDto.department,
      qualification: createTeacherDto.qualification,
      experience: createTeacherDto.experience,
      user,
    });

    const savedTeacher = await this.teacherRepository.save(teacher);

    return this.findOne(savedTeacher.id);
  }

  // GET ALL TEACHERS
  async findAll() {
    return this.teacherRepository.find({
      relations: { user: true },
      select: {
        id: true,
        department: true,
        qualification: true,
        experience: true,
        user: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    });
  }

  // GET ONE TEACHER
  async findOne(id: number) {
    const teacher = await this.teacherRepository.findOne({
      where: { id },
      relations: { user: true },
      select: {
        id: true,
        department: true,
        qualification: true,
        experience: true,
        user: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    return teacher;
  }

  // UPDATE TEACHER
  async update(id: number, updateTeacherDto: UpdateTeacherDto) {
    const teacher = await this.findOne(id);

    if (updateTeacherDto.userId !== undefined) {
      throw new ConflictException(
        'Changing the teacher user account is not allowed',
      );
    }

    Object.assign(teacher, updateTeacherDto);

    await this.teacherRepository.save(teacher);

    return this.findOne(id);
  }

  // DELETE TEACHER
  async remove(id: number) {
    const teacher = await this.findOne(id);

    await this.teacherRepository.remove(teacher);

    return {
      message: 'Teacher deleted successfully',
      teacher,
    };
  }

  // ASSIGN COURSE TO TEACHER
  async assignCourse(teacherId: number, courseId: number) {
    const teacher = await this.teacherRepository.findOne({
      where: { id: teacherId },
      relations: { user: true, courses: true },
      select: {
        id: true,
        department: true,
        qualification: true,
        experience: true,
        user: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
        courses: {
          id: true,
          title: true,
          description: true,
          duration: true,
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    const course = await this.courseRepository.findOneBy({
      id: courseId,
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const alreadyAssigned = teacher.courses.some(
      (existingCourse) => existingCourse.id === courseId,
    );

    if (alreadyAssigned) {
      throw new ConflictException(
        'Course is already assigned to this teacher',
      );
    }

    teacher.courses.push(course);

    await this.teacherRepository.save(teacher);

    return {
      message: 'Course assigned to teacher successfully',
      teacher: {
        id: teacher.id,
        department: teacher.department,
        qualification: teacher.qualification,
        experience: teacher.experience,
        user: teacher.user,
      },
      course,
    };
  }

  // GET ALL COURSES OF A TEACHER
  async getTeacherCourses(teacherId: number) {
    const teacher = await this.teacherRepository.findOne({
      where: { id: teacherId },
      relations: { courses: true },
      select: {
        id: true,
        courses: {
          id: true,
          title: true,
          description: true,
          duration: true,
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    return teacher.courses;
  }
}
