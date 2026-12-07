
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';

import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { Student } from './entities/student.entity.js';
import { Course } from '../courses/entities/course.entity.js';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepository: Repository<Student>,

    @InjectRepository(Course)
    private readonly courseRepository: Repository<Course>,
  ) {}

  // CREATE STUDENT
  async create(createStudentDto: CreateStudentDto) {
    const student = this.studentRepository.create(createStudentDto);
    return await this.studentRepository.save(student);
  }

  // GET STUDENTS WITH SEARCH AND PAGINATION
  async findAll(search = '', page = 1, limit = 10) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));

    const searchTerm = search.trim();

    const where = searchTerm
      ? [
          { name: Like(`%${searchTerm}%`) },
          { email: Like(`%${searchTerm}%`) },
        ]
      : {};

    const [students, total] = await this.studentRepository.findAndCount({
      where,
      order: { id: 'ASC' },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    return {
      data: students,
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    };
  }

  // GET ONE STUDENT
  async findOne(id: number) {
    const student = await this.studentRepository.findOneBy({ id });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return student;
  }

  // UPDATE STUDENT
  async update(id: number, updateStudentDto: UpdateStudentDto) {
    const student = await this.findOne(id);

    Object.assign(student, updateStudentDto);

    return await this.studentRepository.save(student);
  }

  // DELETE STUDENT
  async remove(id: number) {
    const student = await this.findOne(id);

    await this.studentRepository.remove(student);

    return {
      message: 'Student deleted successfully',
      student,
    };
  }

  // ENROLL STUDENT IN COURSE
  async enrollInCourse(studentId: number, courseId: number) {
    const student = await this.studentRepository.findOne({
      where: { id: studentId },
      relations: { courses: true },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    const course = await this.courseRepository.findOneBy({
      id: courseId,
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const alreadyEnrolled = student.courses.some(
      (existingCourse) => existingCourse.id === courseId,
    );

    if (alreadyEnrolled) {
      throw new ConflictException(
        'Student is already enrolled in this course',
      );
    }

    student.courses.push(course);

    return await this.studentRepository.save(student);
  }

  // GET ALL COURSES OF A STUDENT
  async getStudentCourses(studentId: number) {
    const student = await this.studentRepository.findOne({
      where: { id: studentId },
      relations: { courses: true },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    return student.courses;
  }
}
