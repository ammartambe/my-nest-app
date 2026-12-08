
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { readFileSync } from 'node:fs';

import { StudentsModule } from './students/students.module.js';
import { TeachersModule } from './teachers/teachers.module.js';
import { CoursesModule } from './courses/courses.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';

const sslCa = process.env.DB_SSL_CA_BASE64
  ? Buffer.from(process.env.DB_SSL_CA_BASE64, 'base64')
  : process.env.DB_SSL_CA_PATH
    ? readFileSync(process.env.DB_SSL_CA_PATH)
    : undefined;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,

      ssl: process.env.DB_SSL === 'true'
        ? {
            ca: sslCa,
            rejectUnauthorized: true,
          }
        : undefined,

      autoLoadEntities: true,
      synchronize: false,
      retryAttempts: 5,
      retryDelay: 3000,
    }),

    StudentsModule,
    TeachersModule,
    CoursesModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
