
import { Test, TestingModule } from '@nestjs/testing';

import { TeachersController } from './teachers.controller.js';
import { TeachersService } from './teachers.service.js';

describe('TeachersController', () => {
  let controller: TeachersController;

  const mockTeachersService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    assignCourse: vi.fn(),
    getTeacherCourses: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeachersController],
      providers: [
        {
          provide: TeachersService,
          useValue: mockTeachersService,
        },
      ],
    }).compile();

    controller = module.get<TeachersController>(TeachersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a teacher', async () => {
    const createTeacherDto = {
      userId: 2,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
    };

    const teacher = {
      id: 1,
      ...createTeacherDto,
    };

    mockTeachersService.create.mockResolvedValue(teacher);

    await expect(
      controller.create(createTeacherDto),
    ).resolves.toEqual(teacher);

    expect(mockTeachersService.create).toHaveBeenCalledWith(
      createTeacherDto,
    );
  });

  it('should return all teachers', async () => {
    const teachers = [
      {
        id: 1,
        department: 'Computer Science',
        qualification: 'MCA',
        experience: 3,
      },
    ];

    mockTeachersService.findAll.mockResolvedValue(teachers);

    await expect(controller.findAll()).resolves.toEqual(teachers);

    expect(mockTeachersService.findAll).toHaveBeenCalled();
  });

  it('should return one teacher', async () => {
    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
    };

    mockTeachersService.findOne.mockResolvedValue(teacher);

    await expect(controller.findOne(1)).resolves.toEqual(teacher);

    expect(mockTeachersService.findOne).toHaveBeenCalledWith(1);
  });

  it('should update a teacher', async () => {
    const updateTeacherDto = {
      experience: 5,
    };

    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 5,
    };

    mockTeachersService.update.mockResolvedValue(teacher);

    await expect(
      controller.update(1, updateTeacherDto),
    ).resolves.toEqual(teacher);

    expect(mockTeachersService.update).toHaveBeenCalledWith(
      1,
      updateTeacherDto,
    );
  });

  it('should delete a teacher', async () => {
    const result = {
      message: 'Teacher deleted successfully',
    };

    mockTeachersService.remove.mockResolvedValue(result);

    await expect(controller.remove(1)).resolves.toEqual(result);

    expect(mockTeachersService.remove).toHaveBeenCalledWith(1);
  });

  it('should assign a course to a teacher', async () => {
    const result = {
      message: 'Course assigned to teacher successfully',
    };

    mockTeachersService.assignCourse.mockResolvedValue(result);

    await expect(
      controller.assignCourse(2, 1),
    ).resolves.toEqual(result);

    expect(mockTeachersService.assignCourse).toHaveBeenCalledWith(2, 1);
  });

  it('should return courses assigned to a teacher', async () => {
    const courses = [
      {
        id: 1,
        title: 'Full Stack Development',
        description: 'Learn frontend and backend development',
        duration: 8,
      },
    ];

    mockTeachersService.getTeacherCourses.mockResolvedValue(courses);

    await expect(
      controller.getTeacherCourses(2),
    ).resolves.toEqual(courses);

    expect(mockTeachersService.getTeacherCourses).toHaveBeenCalledWith(2);
  });
});
