
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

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

  // GET ALL STUDENTS
  async findAll() {
    return await this.studentRepository.find();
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
