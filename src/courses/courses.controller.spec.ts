
import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { CoursesController } from './courses.controller.js';
import { CoursesService } from './courses.service.js';

describe('CoursesController', () => {
  let controller: CoursesController;

  const mockCoursesService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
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
      controllers: [CoursesController],
      providers: [
        {
          provide: CoursesService,
          useValue: mockCoursesService,
        },
      ],
    }).compile();

    controller = module.get<CoursesController>(CoursesController);
  });

  // TEST 1: CONTROLLER DEFINED
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // TEST 2: CREATE COURSE
  it('should create a course', async () => {
    mockCoursesService.create.mockResolvedValue(course);

    const result = await controller.create({
      title: course.title,
      description: course.description,
      duration: course.duration,
    });

    expect(result).toEqual(course);
    expect(mockCoursesService.create).toHaveBeenCalled();
  });

  // TEST 3: GET ALL COURSES
  it('should return all courses', async () => {
    mockCoursesService.findAll.mockResolvedValue([course]);

    const result = await controller.findAll();

    expect(result).toEqual([course]);
    expect(mockCoursesService.findAll).toHaveBeenCalled();
  });

  // TEST 4: GET ONE COURSE
  it('should return one course', async () => {
    mockCoursesService.findOne.mockResolvedValue(course);

    const result = await controller.findOne(1);

    expect(result).toEqual(course);
    expect(mockCoursesService.findOne).toHaveBeenCalledWith(1);
  });

  // TEST 5: UPDATE COURSE
  it('should update a course', async () => {
    const updatedCourse = {
      ...course,
      duration: 8,
    };

    mockCoursesService.update.mockResolvedValue(updatedCourse);

    const result = await controller.update(1, {
      duration: 8,
    });

    expect(result).toEqual(updatedCourse);
    expect(mockCoursesService.update).toHaveBeenCalledWith(1, {
      duration: 8,
    });
  });

  // TEST 6: DELETE COURSE
  it('should delete a course', async () => {
    const response = {
      message: 'Course deleted successfully',
      course,
    };

    mockCoursesService.remove.mockResolvedValue(response);

    const result = await controller.remove(1);

    expect(result).toEqual(response);
    expect(mockCoursesService.remove).toHaveBeenCalledWith(1);
  });

  // TEST 7: SERVICE ERROR PROPAGATION
  it('should propagate service errors', async () => {
    mockCoursesService.findOne.mockRejectedValue(
      new Error('Course not found'),
    );

    await expect(controller.findOne(999)).rejects.toThrow(
      'Course not found',
    );
  });
});
