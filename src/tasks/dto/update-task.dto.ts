import { TaskStatus } from '../task.entity';

export class UpdateTaskDto {
  title?: string;
  description?: string | null;
  category?: string;
  status?: TaskStatus;
}




