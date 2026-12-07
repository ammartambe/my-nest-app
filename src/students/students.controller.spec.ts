
import { Test, TestingModule } from '@nestjs/testing';

import { StudentsController } from './students.controller.js';
import { StudentsService } from './students.service.js';

describe('StudentsController', () => {
  let controller: StudentsController;

  const mockStudentsService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    enrollInCourse: vi.fn(),
    getStudentCourses: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudentsController],
      providers: [
        {
          provide: StudentsService,
          useValue: mockStudentsService,
        },
      ],
    }).compile();

    controller = module.get<StudentsController>(StudentsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a student', async () => {
    const createStudentDto = {
      name: 'Ammar',
      age: 21,
      email: 'ammar@example.com',
    };

    const student = {
      id: 1,
      ...createStudentDto,
    };

    mockStudentsService.create.mockResolvedValue(student);

    await expect(
      controller.create(createStudentDto),
    ).resolves.toEqual(student);

    expect(mockStudentsService.create).toHaveBeenCalledWith(
      createStudentDto,
    );
  });

  it('should return all students', async () => {
    const students = [
      {
        id: 1,
        name: 'Ammar',
        age: 21,
        email: 'ammar@example.com',
      },
    ];

    mockStudentsService.findAll.mockResolvedValue(students);

    await expect(controller.findAll()).resolves.toEqual(students);

    expect(mockStudentsService.findAll).toHaveBeenCalled();
  });

  it('should return one student', async () => {
    const student = {
      id: 1,
      name: 'Ammar',
      age: 21,
      email: 'ammar@example.com',
    };

    mockStudentsService.findOne.mockResolvedValue(student);

    await expect(controller.findOne(1)).resolves.toEqual(student);

    expect(mockStudentsService.findOne).toHaveBeenCalledWith(1);
  });

  it('should update a student', async () => {
    const updateStudentDto = {
      age: 22,
    };

    const student = {
      id: 1,
      name: 'Ammar',
      age: 22,
      email: 'ammar@example.com',
    };

    mockStudentsService.update.mockResolvedValue(student);

    await expect(
      controller.update(1, updateStudentDto),
    ).resolves.toEqual(student);

    expect(mockStudentsService.update).toHaveBeenCalledWith(
      1,
      updateStudentDto,
    );
  });

  it('should delete a student', async () => {
    const result = {
      message: 'Student deleted successfully',
    };

    mockStudentsService.remove.mockResolvedValue(result);

    await expect(controller.remove(1)).resolves.toEqual(result);

    expect(mockStudentsService.remove).toHaveBeenCalledWith(1);
  });

  it('should enroll a student in a course', async () => {
    const result = {
      id: 1,
      name: 'Ammar',
      courses: [
        {
          id: 1,
          title: 'Full Stack Development',
        },
      ],
    };

    mockStudentsService.enrollInCourse.mockResolvedValue(result);

    await expect(
      controller.enrollInCourse(1, 1),
    ).resolves.toEqual(result);

    expect(mockStudentsService.enrollInCourse).toHaveBeenCalledWith(1, 1);
  });

  it('should return courses assigned to a student', async () => {
    const courses = [
      {
        id: 1,
        title: 'Full Stack Development',
        description: 'Learn frontend and backend development',
        duration: 8,
      },
    ];

    mockStudentsService.getStudentCourses.mockResolvedValue(courses);

    await expect(
      controller.getStudentCourses(1),
    ).resolves.toEqual(courses);

    expect(mockStudentsService.getStudentCourses).toHaveBeenCalledWith(1);
  });
});
