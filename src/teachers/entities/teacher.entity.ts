
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';

import { User } from '../../users/user.entity.js';
import { Course } from '../../courses/entities/course.entity.js';

@Entity('teachers')
export class Teacher {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 100 })
  department!: string;

  @Column({ type: 'varchar', length: 100 })
  qualification!: string;

  @Column({ type: 'int' })
  experience!: number;

  // TEACHER - USER RELATIONSHIP
  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user!: User;

  // TEACHER - COURSE RELATIONSHIP
  @ManyToMany(() => Course, (course) => course.teachers)
  @JoinTable()
  courses!: Course[];
}
