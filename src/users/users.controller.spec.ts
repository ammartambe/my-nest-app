
import { Test, TestingModule } from '@nestjs/testing';

import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUsersService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  // TEST 1: CONTROLLER SHOULD BE DEFINED
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // TEST 2: SHOULD RETURN ALL USERS
  it('should return all users', () => {
    const users = [
      {
        id: 1,
        name: 'Test User',
        email: 'testuser@example.com',
        role: 'admin',
      },
    ];

    mockUsersService.findAll.mockReturnValue(users);

    expect(controller.findAll()).toEqual(users);
    expect(mockUsersService.findAll).toHaveBeenCalled();
  });

  // TEST 3: SHOULD RETURN ONE USER
  it('should return one user', () => {
    const user = {
      id: 1,
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'admin',
    };

    mockUsersService.findOne.mockReturnValue(user);

    expect(controller.findOne(1)).toEqual(user);
  });

  // TEST 4: SHOULD CREATE USER
  it('should create a user', () => {
    const createUserDto = {
      name: 'New Teacher',
      email: 'newteacher@example.com',
      password: 'Teacher@123',
      role: 'teacher',
    };

    const result = {
      message: 'User created successfully',
    };

    mockUsersService.create.mockReturnValue(result);

    expect(controller.create(createUserDto)).toEqual(result);
  });

  // TEST 5: SHOULD UPDATE USER
  it('should update a user', () => {
    const updateUserDto = {
      name: 'Updated Teacher',
    };

    const result = {
      message: 'User updated successfully',
    };

    mockUsersService.update.mockReturnValue(result);

    expect(controller.update(3, updateUserDto)).toEqual(result);
  });

  // TEST 6: SHOULD DELETE USER
  it('should delete a user', () => {
    const result = {
      message: 'User deleted successfully',
    };

    mockUsersService.remove.mockReturnValue(result);

    expect(controller.remove(3)).toEqual(result);
  });
});
