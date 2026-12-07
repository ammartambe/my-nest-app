
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { CoursesService } from './courses.service.js';
import { Course } from './entities/course.entity.js';

describe('CoursesService', () => {
  let service: CoursesService;

  const mockCourseRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOneBy: vi.fn(),
    remove: vi.fn(),
  };

  const course = {
    id: 1,
    title: 'Full Stack Development',
    description: 'Learn frontend and backend development',
    duration: 6,
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        {
          provide: getRepositoryToken(Course),
          useValue: mockCourseRepository,
        },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
  });

  // TEST 1: SERVICE DEFINED
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // TEST 2: CREATE COURSE
  it('should create a course', async () => {
    mockCourseRepository.create.mockReturnValue(course);
    mockCourseRepository.save.mockResolvedValue(course);

    const result = await service.create({
      title: course.title,
      description: course.description,
      duration: course.duration,
    });

    expect(result).toEqual(course);
    expect(mockCourseRepository.save).toHaveBeenCalledWith(course);
  });

  // TEST 3: GET ALL COURSES
  it('should return all courses', async () => {
    mockCourseRepository.find.mockResolvedValue([course]);

    const result = await service.findAll();

    expect(result).toEqual([course]);
    expect(mockCourseRepository.find).toHaveBeenCalled();
  });

  // TEST 4: GET ONE COURSE
  it('should return one course', async () => {
    mockCourseRepository.findOneBy.mockResolvedValue(course);

    const result = await service.findOne(1);

    expect(result).toEqual(course);
    expect(mockCourseRepository.findOneBy).toHaveBeenCalledWith({
      id: 1,
    });
  });

  // TEST 5: COURSE NOT FOUND
  it('should throw NotFoundException when course does not exist', async () => {
    mockCourseRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(
      NotFoundException,
    );
  });

  // TEST 6: UPDATE COURSE
  it('should update a course', async () => {
    const updatedCourse = {
      ...course,
      duration: 8,
    };

    mockCourseRepository.findOneBy.mockResolvedValue(course);
    mockCourseRepository.save.mockResolvedValue(updatedCourse);

    const result = await service.update(1, {
      duration: 8,
    });

    expect(result.duration).toBe(8);
    expect(mockCourseRepository.save).toHaveBeenCalled();
  });

  // TEST 7: DELETE COURSE
  it('should delete a course', async () => {
    mockCourseRepository.findOneBy.mockResolvedValue(course);
    mockCourseRepository.remove.mockResolvedValue(course);

    const result = await service.remove(1);

    expect(result).toEqual({
      message: 'Course deleted successfully',
      course,
    });

    expect(mockCourseRepository.remove).toHaveBeenCalledWith(course);
  });
});
