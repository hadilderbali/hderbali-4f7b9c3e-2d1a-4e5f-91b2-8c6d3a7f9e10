export enum TaskStatus {
  TODO = 'Todo',
  IN_PROGRESS = 'InProgress',
  DONE = 'Done'
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  category: string;
  status: TaskStatus;
  organization: {
    id: number;
    name: string;
  };
  createdBy: {
    id: number;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string | null;
  category: string;
  status: TaskStatus;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string | null;
  category?: string;
  status?: TaskStatus;
}



