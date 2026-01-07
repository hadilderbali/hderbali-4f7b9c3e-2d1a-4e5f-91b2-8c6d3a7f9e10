import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Task } from '../tasks/task.entity';

@Entity({ name: 'organizations' })
export class Organization {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  name!: string;

  @Column({ type: 'integer', nullable: true })
  parentId!: number | null;

  @OneToMany(() => User, (user: User) => user.organization)
  users!: User[];

  @OneToMany(() => Task, (task: Task) => task.organization)
  tasks!: Task[];
}


