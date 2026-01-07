import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { User } from '../users/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    private auditService: AuditService,
  ) {}

  async create(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      organization: user.organization,
      createdBy: user,
    });

    const savedTask = await this.taskRepository.save(task);

    this.auditService.logTaskCreate(user.id, user.email, user.role, savedTask.id, savedTask.title);

    return savedTask;
  }

  async findAll(user: User): Promise<Task[]> {
    return await this.taskRepository.find({
      where: {
        organization: { id: user.organization.id },
      },
      relations: ['organization', 'createdBy'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

 
  async findOne(id: number, user: User): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: {
        id,
        organization: { id: user.organization.id },
      },
      relations: ['organization', 'createdBy'],
    });

    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    return task;
  }

 
  async update(id: number, updateTaskDto: UpdateTaskDto, user: User): Promise<Task> {
    const task = await this.findOne(id, user); 

    Object.assign(task, updateTaskDto);

    const updatedTask = await this.taskRepository.save(task);

    this.auditService.logTaskUpdate(user.id, user.email, user.role, updatedTask.id, updatedTask.title);

    return updatedTask;
  }

  async remove(id: number, user: User): Promise<void> {
    const task = await this.findOne(id, user);
    
    this.auditService.logTaskDelete(user.id, user.email, user.role, task.id, task.title);
    
    await this.taskRepository.remove(task);
  }
}

