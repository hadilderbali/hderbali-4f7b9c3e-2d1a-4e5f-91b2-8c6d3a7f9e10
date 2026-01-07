import { Injectable } from '@nestjs/common';
import { UserRole } from '../users/user.entity';

export interface AuditLogEntry {
  timestamp: Date;
  action: string;
  userId?: number;
  userEmail?: string;
  userRole?: UserRole;
  details?: string;
}

@Injectable()
export class AuditService {
  private auditLogs: AuditLogEntry[] = [];

  log(action: string, userId?: number, userEmail?: string, userRole?: UserRole, details?: string): void {
    const entry: AuditLogEntry = {
      timestamp: new Date(),
      action,
      userId,
      userEmail,
      userRole,
      details,
    };

    this.auditLogs.push(entry);

    console.log('[AUDIT LOG]', JSON.stringify(entry, null, 2));
  }

  logTaskCreate(userId: number, userEmail: string, userRole: UserRole, taskId: number, taskTitle: string): void {
    this.log(
      'TASK_CREATE',
      userId,
      userEmail,
      userRole,
      `Task created: ID=${taskId}, Title="${taskTitle}"`,
    );
  }

  logTaskUpdate(userId: number, userEmail: string, userRole: UserRole, taskId: number, taskTitle: string): void {
    this.log(
      'TASK_UPDATE',
      userId,
      userEmail,
      userRole,
      `Task updated: ID=${taskId}, Title="${taskTitle}"`,
    );
  }

  logTaskDelete(userId: number, userEmail: string, userRole: UserRole, taskId: number, taskTitle: string): void {
    this.log(
      'TASK_DELETE',
      userId,
      userEmail,
      userRole,
      `Task deleted: ID=${taskId}, Title="${taskTitle}"`,
    );
  }

  logAccessDenied(userId: number, userEmail: string, userRole: UserRole, reason: string): void {
    this.log(
      'ACCESS_DENIED',
      userId,
      userEmail,
      userRole,
      reason,
    );
  }

  getAuditLogs(): AuditLogEntry[] {
    return [...this.auditLogs].reverse();
  }
}




