import { Controller, Get, Patch, Body, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    return this.usersService.findById(user.id);
  }

  @Patch('profile')
  async updateProfile(
    @CurrentUser() user: any,
    @Body() updateData: { name?: string; email?: string },
  ) {
    return this.usersService.update(user.id, updateData);
  }

  @Delete('profile')
  async deleteAccount(@CurrentUser() user: any) {
    await this.usersService.delete(user.id);
    return { message: 'Conta eliminada com sucesso' };
  }
}