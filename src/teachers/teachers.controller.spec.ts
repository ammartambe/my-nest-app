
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
});
