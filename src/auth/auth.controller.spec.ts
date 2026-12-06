
import { Test, TestingModule } from '@nestjs/testing';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    register: vi.fn(),
    login: vi.fn(),
    getProfile: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should register a user', async () => {
    const registerDto = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'Password@123',
    };

    const result = {
      message: 'User registered successfully',
    };

    mockAuthService.register.mockResolvedValue(result);

    await expect(controller.register(registerDto)).resolves.toEqual(result);

    expect(mockAuthService.register).toHaveBeenCalledWith(registerDto);
  });

  it('should login a user', async () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'Password@123',
    };

    const result = {
      message: 'Login successful',
      access_token: 'mock-jwt-token',
    };

    mockAuthService.login.mockResolvedValue(result);

    await expect(controller.login(loginDto)).resolves.toEqual(result);

    expect(mockAuthService.login).toHaveBeenCalledWith(loginDto);
  });

  it('should return the user profile', async () => {
    const user = {
      userId: 1,
      email: 'test@example.com',
      role: 'student' as any,
    };

    const result = {
      message: 'Profile fetched successfully',
      user: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'student',
      },
    };

    mockAuthService.getProfile.mockResolvedValue(result);

    const response = await controller.getProfile({ user });

    expect(response).toEqual(result);
    expect(mockAuthService.getProfile).toHaveBeenCalledWith(1);
  });

  it('should return the admin welcome message', () => {
    const user = {
      userId: 1,
      email: 'admin@example.com',
      role: 'admin' as any,
    };

    const result = controller.adminOnly({ user });

    expect(result.message).toBe(
      'Welcome Admin! You have permission to access this route.',
    );

    expect(result.user).toEqual(user);
  });
});
