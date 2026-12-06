import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { UserRole } from '../common/enums/user-role.enum.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  // GET LOGGED-IN USER PROFILE
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(
    @Request() req: {
      user: { userId: number; email: string; role: UserRole };
    },
  ) {
    return this.authService.getProfile(req.user.userId);
  }

  // ADMIN ONLY
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin')
  adminOnly(
    @Request() req: {
      user: { userId: number; email: string; role: UserRole };
    },
  ) {
    return {
      message: 'Welcome Admin! You have permission to access this route.',
      user: req.user,
    };
  }
}