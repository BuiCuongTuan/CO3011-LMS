import { Request } from 'express';

export type Role = 'ADMIN' | 'LECTURER' | 'STUDENT';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  studentCode: string | null;
  role: Role;
  status: 'ACTIVE';
  demo?: { accountEmail: string; activeRole: Role | 'ACCOUNT'; roles: Role[] };
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  authAccount?: AuthUser;
  sessionExpiresAt?: number;
}
