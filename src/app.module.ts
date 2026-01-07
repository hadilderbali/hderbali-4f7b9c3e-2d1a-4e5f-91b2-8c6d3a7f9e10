import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './organizations/organization.entity';
import { User } from './users/user.entity';
import { Task } from './tasks/task.entity';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { AuditModule } from './audit/audit.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'secure-task-management.sqlite',
      entities: [Organization, User, Task],
      synchronize: true,
    }),
    AuthModule,
    TasksModule,
    AuditModule,
    SeedModule,
  ],
})
export class AppModule {}



