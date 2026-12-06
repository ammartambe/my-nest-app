
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service.js';
import { User } from '../users/user.entity.js';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserRepository = {
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };

  const mockJwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should register a new user with a hashed password', async () => {
    const registerDto = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'Password@123',
    };

    const newUser = {
      id: 1,
      name: registerDto.name,
      email: registerDto.email,
      password: 'hashed-password',
      role: 'student',
    };

    mockUserRepository.findOne.mockResolvedValue(null);
    mockUserRepository.create.mockReturnValue(newUser);
    mockUserRepository.save.mockResolvedValue(newUser);

    const result = await service.register(registerDto);

    const createdUser = mockUserRepository.create.mock.calls[0][0];

    expect(createdUser.password).not.toBe(registerDto.password);
    expect(
      await bcrypt.compare(registerDto.password, createdUser.password),
    ).toBe(true);

    expect(result).toEqual({
      message: 'User registered successfully',
      user: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'student',
      },
    });
  });

  it('should reject registration if email already exists', async () => {
    mockUserRepository.findOne.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
    });

    await expect(
      service.register({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password@123',
      }),
    ).rejects.toThrow(ConflictException);

    expect(mockUserRepository.save).not.toHaveBeenCalled();
  });

  it('should login successfully and generate a JWT token', async () => {
    const password = 'Password@123';
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      password: hashedPassword,
      role: 'student',
    };

    mockUserRepository.findOne.mockResolvedValue(user);
    mockJwtService.signAsync.mockResolvedValue('mock-jwt-token');

    const result = await service.login({
      email: user.email,
      password,
    });

    expect(mockJwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    expect(result.access_token).toBe('mock-jwt-token');
    expect(result.message).toBe('Login successful');
    expect(result.user.email).toBe(user.email);
  });

  it('should reject login with an incorrect password', async () => {
    const hashedPassword = await bcrypt.hash('Correct@123', 12);

    mockUserRepository.findOne.mockResolvedValue({
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      password: hashedPassword,
      role: 'student',
    });

    await expect(
      service.login({
        email: 'test@example.com',
        password: 'Wrong@123',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(mockJwtService.signAsync).not.toHaveBeenCalled();
  });

  it('should return the user profile', async () => {
    const user = {
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'student',
    };

    mockUserRepository.findOne.mockResolvedValue(user);

    const result = await service.getProfile(1);

    expect(mockUserRepository.findOne).toHaveBeenCalledWith({
      where: { id: 1 },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    expect(result).toEqual({
      message: 'Profile fetched successfully',
      user,
    });
  });

  it('should reject profile request if user does not exist', async () => {
    mockUserRepository.findOne.mockResolvedValue(null);

    await expect(service.getProfile(999)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
