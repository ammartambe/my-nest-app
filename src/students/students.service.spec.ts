
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';

import { StudentsService } from './students.service.js';
import { Student } from './entities/student.entity.js';

describe('StudentsService', () => {
  let service: StudentsService;

  const mockStudentRepository = {
    create: vi.fn(),
    save: vi.fn(),
    find: vi.fn(),
    findOneBy: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentsService,
        {
          provide: getRepositoryToken(Student),
          useValue: mockStudentRepository,
        },
      ],
    }).compile();

    service = module.get<StudentsService>(StudentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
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

    mockStudentRepository.create.mockReturnValue(student);
    mockStudentRepository.save.mockResolvedValue(student);

    const result = await service.create(createStudentDto);

    expect(mockStudentRepository.create).toHaveBeenCalledWith(
      createStudentDto,
    );
    expect(mockStudentRepository.save).toHaveBeenCalledWith(student);
    expect(result).toEqual(student);
  });

  it('should return all students', async () => {
    const students = [
      {
        id: 1,
        name: 'Ammar',
        age: 21,
        email: 'ammar@example.com',
      },
      {
        id: 2,
        name: 'Rahul',
        age: 24,
        email: 'rahul@example.com',
      },
    ];

    mockStudentRepository.find.mockResolvedValue(students);

    const result = await service.findAll();

    expect(result).toEqual(students);
    expect(mockStudentRepository.find).toHaveBeenCalled();
  });

  it('should return one student by ID', async () => {
    const student = {
      id: 1,
      name: 'Ammar',
      age: 21,
      email: 'ammar@example.com',
    };

    mockStudentRepository.findOneBy.mockResolvedValue(student);

    const result = await service.findOne(1);

    expect(mockStudentRepository.findOneBy).toHaveBeenCalledWith({
      id: 1,
    });
    expect(result).toEqual(student);
  });

  it('should throw NotFoundException if student does not exist', async () => {
    mockStudentRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should update a student', async () => {
    const student = {
      id: 1,
      name: 'Ammar',
      age: 21,
      email: 'ammar@example.com',
    };

    const updateStudentDto = {
      age: 22,
    };

    mockStudentRepository.findOneBy.mockResolvedValue(student);
    mockStudentRepository.save.mockImplementation(async (value) => value);

    const result = await service.update(1, updateStudentDto);

    expect(student.age).toBe(22);
    expect(mockStudentRepository.save).toHaveBeenCalledWith(student);
    expect(result.age).toBe(22);
  });

  it('should delete a student', async () => {
    const student = {
      id: 1,
      name: 'Ammar',
      age: 21,
      email: 'ammar@example.com',
    };

    mockStudentRepository.findOneBy.mockResolvedValue(student);
    mockStudentRepository.remove.mockResolvedValue(student);

    const result = await service.remove(1);

    expect(mockStudentRepository.remove).toHaveBeenCalledWith(student);

    expect(result).toEqual({
      message: 'Student deleted successfully',
      student,
    });
  });
});
