
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { TeachersService } from './teachers.service.js';
import { Teacher } from './entities/teacher.entity.js';
import { User } from '../users/user.entity.js';
import { Course } from '../courses/entities/course.entity.js';

describe('TeachersService', () => {
  let service: TeachersService;

  const mockTeacherRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOne: vi.fn(),
    remove: vi.fn(),
  };

  const mockUserRepository = {
    findOne: vi.fn(),
  };

  const mockCourseRepository = {
    findOneBy: vi.fn(),
  };

  const safeTeacherSelect = {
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
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeachersService,
        {
          provide: getRepositoryToken(Teacher),
          useValue: mockTeacherRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: getRepositoryToken(Course),
          useValue: mockCourseRepository,
        },
      ],
    }).compile();

    service = module.get<TeachersService>(TeachersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a teacher', async () => {
    const user = { id: 2 };

    const createTeacherDto = {
      userId: 2,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
    };

    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
      user,
    };

    mockUserRepository.findOne.mockResolvedValue(user);
    mockTeacherRepository.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(teacher);

    mockTeacherRepository.create.mockReturnValue(teacher);
    mockTeacherRepository.save.mockResolvedValue(teacher);

    const result = await service.create(createTeacherDto);

    expect(mockTeacherRepository.create).toHaveBeenCalled();
    expect(mockTeacherRepository.save).toHaveBeenCalledWith(teacher);
    expect(result).toEqual(teacher);
  });

  it('should throw NotFoundException if user does not exist', async () => {
    mockUserRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create({
        userId: 999,
        department: 'Computer Science',
        qualification: 'MCA',
        experience: 3,
      }),
    ).rejects.toThrow(NotFoundException);

    expect(mockTeacherRepository.save).not.toHaveBeenCalled();
  });

  it('should reject duplicate teacher profiles', async () => {
    const user = { id: 2 };

    mockUserRepository.findOne.mockResolvedValue(user);
    mockTeacherRepository.findOne.mockResolvedValue({
      id: 1,
      user,
    });

    await expect(
      service.create({
        userId: 2,
        department: 'Computer Science',
        qualification: 'MCA',
        experience: 3,
      }),
    ).rejects.toThrow(ConflictException);

    expect(mockTeacherRepository.save).not.toHaveBeenCalled();
  });

  it('should return all teachers without exposing passwords', async () => {
    const teachers = [
      {
        id: 1,
        department: 'Computer Science',
        qualification: 'MCA',
        experience: 3,
      },
    ];

    mockTeacherRepository.find.mockResolvedValue(teachers);

    const result = await service.findAll();

    expect(mockTeacherRepository.find).toHaveBeenCalledWith({
      relations: { user: true },
      select: safeTeacherSelect,
    });

    expect(result).toEqual(teachers);
  });

  it('should return one teacher without exposing passwords', async () => {
    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
    };

    mockTeacherRepository.findOne.mockResolvedValue(teacher);

    const result = await service.findOne(1);

    expect(mockTeacherRepository.findOne).toHaveBeenCalledWith({
      where: { id: 1 },
      relations: { user: true },
      select: safeTeacherSelect,
    });

    expect(result).toEqual(teacher);
  });

  it('should throw NotFoundException if teacher does not exist', async () => {
    mockTeacherRepository.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should update a teacher', async () => {
    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
      user: { id: 2 },
    };

    mockTeacherRepository.findOne.mockResolvedValue(teacher);
    mockTeacherRepository.save.mockImplementation(async (value) => value);

    const result = await service.update(1, {
      experience: 5,
    });

    expect(teacher.experience).toBe(5);
    expect(mockTeacherRepository.save).toHaveBeenCalledWith(teacher);
    expect(result.experience).toBe(5);
  });

  it('should prevent changing the teacher user account', async () => {
    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
      user: { id: 2 },
    };

    mockTeacherRepository.findOne.mockResolvedValue(teacher);

    await expect(
      service.update(1, { userId: 3 }),
    ).rejects.toThrow(ConflictException);

    expect(mockTeacherRepository.save).not.toHaveBeenCalled();
  });

  it('should delete a teacher', async () => {
    const teacher = {
      id: 1,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
      user: { id: 2 },
    };

    mockTeacherRepository.findOne.mockResolvedValue(teacher);
    mockTeacherRepository.remove.mockResolvedValue(teacher);

    const result = await service.remove(1);

    expect(mockTeacherRepository.remove).toHaveBeenCalledWith(teacher);

    expect(result).toEqual({
      message: 'Teacher deleted successfully',
      teacher,
    });
  });

  // Teacher-Course relationship tests

  it('should assign a course to a teacher', async () => {
    const course = {
      id: 1,
      title: 'Full Stack Development',
      description: 'Learn frontend and backend development',
      duration: 8,
    };

    const teacher = {
      id: 2,
      department: 'Computer Science',
      qualification: 'MCA',
      experience: 3,
      user: {
        id: 2,
        name: 'Test Teacher',
        email: 'teacher@example.com',
        role: 'teacher',
      },
      courses: [],
    };

    mockTeacherRepository.findOne.mockResolvedValue(teacher);
    mockCourseRepository.findOneBy.mockResolvedValue(course);
    mockTeacherRepository.save.mockResolvedValue(teacher);

    const result = await service.assignCourse(2, 1);

    expect(mockCourseRepository.findOneBy)
      .toHaveBeenCalledWith({ id: 1 });

    expect(teacher.courses).toContain(course);
    expect(mockTeacherRepository.save).toHaveBeenCalledWith(teacher);

    expect(result.message).toBe(
      'Course assigned to teacher successfully',
    );
    expect(result.course).toEqual(course);
  });

  it('should throw NotFoundException if teacher does not exist during assignment', async () => {
    mockTeacherRepository.findOne.mockResolvedValue(null);

    await expect(
      service.assignCourse(999, 1),
    ).rejects.toThrow(NotFoundException);

    expect(mockCourseRepository.findOneBy).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException if course does not exist', async () => {
    mockTeacherRepository.findOne.mockResolvedValue({
      id: 2,
      courses: [],
    });

    mockCourseRepository.findOneBy.mockResolvedValue(null);

    await expect(
      service.assignCourse(2, 999),
    ).rejects.toThrow(NotFoundException);

    expect(mockTeacherRepository.save).not.toHaveBeenCalled();
  });

  it('should prevent assigning the same course twice', async () => {
    const course = {
      id: 1,
      title: 'Full Stack Development',
    };

    mockTeacherRepository.findOne.mockResolvedValue({
      id: 2,
      courses: [course],
    });

    mockCourseRepository.findOneBy.mockResolvedValue(course);

    await expect(
      service.assignCourse(2, 1),
    ).rejects.toThrow(ConflictException);

    expect(mockTeacherRepository.save).not.toHaveBeenCalled();
  });

  it('should return all courses assigned to a teacher', async () => {
    const courses = [
      {
        id: 1,
        title: 'Full Stack Development',
        description: 'Learn frontend and backend development',
        duration: 8,
      },
    ];

    mockTeacherRepository.findOne.mockResolvedValue({
      id: 2,
      courses,
    });

    const result = await service.getTeacherCourses(2);

    expect(mockTeacherRepository.findOne).toHaveBeenCalledWith({
      where: { id: 2 },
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

    expect(result).toEqual(courses);
  });

  it('should throw NotFoundException if teacher does not exist when getting courses', async () => {
    mockTeacherRepository.findOne.mockResolvedValue(null);

    await expect(
      service.getTeacherCourses(999),
    ).rejects.toThrow(NotFoundException);
  });
});

