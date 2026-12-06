
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';

import { User } from '../../users/user.entity.js';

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

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user!: User;
}
