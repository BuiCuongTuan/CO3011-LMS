import { Body, Controller, Get, HttpCode, Inject, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest } from '../auth/auth.types';
import { IdPipe } from '../common/id.pipe';
import { UsersService } from './users.service';
import { CreateUserDto, ImportUsersDto, ListUsersDto, UpdateUserDto } from './users.dto';

@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
  constructor(@Inject(UsersService) private readonly users: UsersService) {}
  @Get() list(@Query() query: ListUsersDto) { return this.users.list(query); }
  @Post() create(@Body() body: CreateUserDto) { return this.users.create(body); }
  @Post('import') @HttpCode(200) import(@Body() body: ImportUsersDto) { return this.users.import(body); }
  @Get(':userId') get(@Param('userId', IdPipe) id: number) { return this.users.get(id); }
  @Patch(':userId') update(@Param('userId', IdPipe) id: number, @Body() body: UpdateUserDto, @Req() req: AuthenticatedRequest) {
    return this.users.update(id, body, req.user!.id);
  }
}
