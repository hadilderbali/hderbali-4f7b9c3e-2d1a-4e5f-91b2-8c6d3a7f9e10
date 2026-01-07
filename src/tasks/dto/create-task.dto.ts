import { TaskStatus } from '../task.entity';

export class CreateTaskDto {
  title!: string;
  description?: string | null;
  category!: string;
  status!: TaskStatus;
}




