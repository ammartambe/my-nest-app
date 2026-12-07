
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
} from 'typeorm';

import { Student } from '../../students/entities/student.entity.js';
import { Teacher } from '../../teachers/entities/teacher.entity.js';

@Entity('courses')
export class Course {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'int' })
  duration!: number;

  // STUDENT - COURSE RELATIONSHIP
  @ManyToMany(() => Student, (student) => student.courses)
  students!: Student[];

  // TEACHER - COURSE RELATIONSHIP
  @ManyToMany(() => Teacher, (teacher) => teacher.courses)
  teachers!: Teacher[];
}
