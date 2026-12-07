
import 'reflect-metadata';
import 'dotenv/config';

import { DataSource } from 'typeorm';

import { User } from './dist/users/user.entity.js';
import { Student } from './dist/students/entities/student.entity.js';
import { Teacher } from './dist/teachers/entities/teacher.entity.js';
import { Course } from './dist/courses/entities/course.entity.js';

export default new DataSource({
  type: 'mysql',

  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'college_management',

  entities: [User, Student, Teacher, Course],

  migrations: ['migrations/*.js'],

  synchronize: false,
});
