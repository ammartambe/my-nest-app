
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { UsersService } from './users.service.js';
import { User } from './user.entity.js';

describe('UsersService', () => {
  let service: UsersService;

  const mockUserRepository = {
    find: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  // TEST 1: SERVICE SHOULD BE DEFINED
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // TEST 2: GET ALL USERS
  it('should return all users', async () => {
    const users = [
      {
        id: 1,
        name: 'Test User',
        email: 'testuser@example.com',
        role: 'admin',
      },
      {
        id: 2,
        name: 'Test Teacher',
        email: 'teacher@example.com',
        role: 'teacher',
      },
    ];

    mockUserRepository.find.mockResolvedValue(users);

    const result = await service.findAll();

    expect(result).toEqual(users);
    expect(mockUserRepository.find).toHaveBeenCalledTimes(1);
  });

  // TEST 3: GET ONE USER
  it('should return one user by ID', async () => {
    const user = {
      id: 1,
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'admin',
    };

    mockUserRepository.findOne.mockResolvedValue(user);

    const result = await service.findOne(1);

    expect(result).toEqual(user);
    expect(mockUserRepository.findOne).toHaveBeenCalled();
  });

  // TEST 4: USER NOT FOUND
  it('should throw NotFoundException if user does not exist', async () => {
    mockUserRepository.findOne.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(
      NotFoundException,
    );
  });

  // TEST 5: CREATE USER WITH HASHED PASSWORD
  it('should create a new user with hashed password', async () => {
    const createUserDto = {
      name: 'New Teacher',
      email: 'newteacher@example.com',
      password: 'Teacher@123',
      role: 'teacher',
    };

    const savedUser = {
      id: 3,
      name: createUserDto.name,
      email: createUserDto.email,
      password: 'hashed-password',
      role: createUserDto.role,
    };

    mockUserRepository.findOne.mockResolvedValue(null);
    mockUserRepository.create.mockReturnValue(savedUser);
    mockUserRepository.save.mockResolvedValue(savedUser);

    const result = await service.create(createUserDto);

    const savedPassword =
      mockUserRepository.create.mock.calls[0][0].password;

    expect(
      await bcrypt.compare(createUserDto.password, savedPassword),
    ).toBe(true);

    expect(result.user).not.toHaveProperty('password');
    expect(result.message).toBe('User created successfully');
  });

  // TEST 6: DUPLICATE EMAIL
  it('should reject duplicate email', async () => {
    mockUserRepository.findOne.mockResolvedValue({
      id: 1,
      email: 'testuser@example.com',
    });

    await expect(
      service.create({
        name: 'Another User',
        email: 'testuser@example.com',
        password: 'Password@123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  // TEST 7: UPDATE USER NAME
  it('should update a user name', async () => {
    const user = {
      id: 3,
      name: 'New Teacher',
      email: 'newteacher@example.com',
      password: 'hashed-password',
      role: 'teacher',
    };

    mockUserRepository.findOne.mockResolvedValue(user);
    mockUserRepository.save.mockImplementation(async (value) => value);

    const result = await service.update(3, {
      name: 'Updated Teacher',
    });

    expect(result.user.name).toBe('Updated Teacher');
    expect(result.message).toBe('User updated successfully');
  });

  // TEST 8: UPDATE PASSWORD
  it('should hash a new password when updating', async () => {
    const user = {
      id: 3,
      name: 'Updated Teacher',
      email: 'newteacher@example.com',
      password: 'old-hashed-password',
      role: 'teacher',
    };

    mockUserRepository.findOne.mockResolvedValue(user);
    mockUserRepository.save.mockImplementation(async (value) => value);

    await service.update(3, {
      password: 'NewPassword@123',
    });

    expect(
      await bcrypt.compare('NewPassword@123', user.password),
    ).toBe(true);
  });

  // TEST 9: UPDATE NON-EXISTING USER
  it('should throw NotFoundException when updating missing user', async () => {
    mockUserRepository.findOne.mockResolvedValue(null);

    await expect(
      service.update(999, { name: 'Unknown User' }),
    ).rejects.toThrow(NotFoundException);
  });

  // TEST 10: DELETE USER
  it('should delete a user', async () => {
    const user = {
      id: 3,
      name: 'Updated Teacher',
      email: 'newteacher@example.com',
      password: 'hashed-password',
      role: 'teacher',
    };

    mockUserRepository.findOne.mockResolvedValue(user);
    mockUserRepository.remove.mockResolvedValue(user);

    const result = await service.remove(3);

    expect(mockUserRepository.remove).toHaveBeenCalledWith(user);
    expect(result.message).toBe('User deleted successfully');
  });

  // TEST 11: DELETE NON-EXISTING USER
  it('should throw NotFoundException when deleting missing user', async () => {
    mockUserRepository.findOne.mockResolvedValue(null);

    await expect(
      service.remove(999),
    ).rejects.toThrow(NotFoundException);
  });
});
