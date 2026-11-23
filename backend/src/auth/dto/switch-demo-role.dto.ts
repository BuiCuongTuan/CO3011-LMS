import { IsIn } from 'class-validator';
import { Role } from '../auth.types';

export class SwitchDemoRoleDto {
  @IsIn(['ADMIN', 'LECTURER', 'STUDENT', 'ACCOUNT'])
  role!: Role | 'ACCOUNT';
}
