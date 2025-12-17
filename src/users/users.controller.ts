import { Controller, Get, Post, Body, Param, Patch, Delete ,Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAllUsers() {
    return this.usersService.findAllUsers();
  }

  @Get(':id')
  findOneUser(@Req() request: Request, @Param('id') id: string) {

    if((request as any).user.id !== Number(id)){
      return { message: 'Forbidden: cannot access other user data' };
    }

    return this.usersService.findOneUser(Number(id));
  }

  @Post()
  createUser(@Body() CreateUserDto: CreateUserDto) {
    return this.usersService.createUser(CreateUserDto);
  }

  @Post('login')
  loginUser(@Body() credentials: { email: string; password: string }) {
    const user = this.usersService.login(String(credentials.email), String(credentials.password));

    if (!user) {
      return { message: 'Invalid credentials' };
    }

    return { message: 'Login successful', user };
  }

  @Patch(':id')
  updateUser(@Req() request: Request, @Param('id') id: string, @Body() UpdateUserDto: UpdateUserDto) {
    if((request as any).user.id !== Number(id)){
      return { message: 'Forbidden: cannot update other user data' };
    }

    return this.usersService.updateUser(Number(id), UpdateUserDto);
  }

  @Delete(':id')
  removeUser(@Req() request: Request, @Param('id') id: string) {
    if((request as any).user.id !== Number(id)){
      return { message: 'Forbidden: cannot delete other user data' };
    }
    return this.usersService.removeUser(Number(id));
  }

  @Post('resetPassword/:email')
  resetPassword(@Param('email') email: string) {
    
    if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      return { message: 'Invalid email format' };
    }

    return this.usersService.resetPassword(String(email));
  }

  @Post('verifyResetToken/:token')
  verifyResetToken(@Body() UpdateUserDto: UpdateUserDto, @Param('token') token: string) {
    const user = this.usersService.verifyResetPasswordToken(token);
    if (!user) {
      return { message: 'Invalid or expired reset token' };
    }

    return this.usersService.updateUser(Number(user.id), UpdateUserDto);
  }
}