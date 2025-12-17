import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import jwt from 'jsonwebtoken';
import { MailService } from '../mail/mail.service';

@Injectable()
export class UsersService {
  getHello(): string {
    return 'Hello World!';
  }

  // In-memory store
  private users: { id: number; name: string; email: string; password: string; }[] = [];
  private nextId = 1;

  // Map of token -> userId
  private tokens = new Map<string, number>();

  // Add constructor injection for MailService
  constructor(private readonly mailService: MailService) {}

  createUser(CreateUserDto: CreateUserDto) {
    const item = {
      id: this.nextId++,
      ...CreateUserDto,
    };
    console.log('Creating user:', item);
    this.users.push(item);
    return item;
  }

  findAllUsers() {
    return this.users.map(user => {
      return { id: user.id, name: user.name, email: user.email }
    });
  }

  findOneUser(id: number) {
    const item = this.users.find((i) => i.id === id);
    if (!item) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return item;
  }

  // Find a user by email (returns undefined if not found)
  findUserByEmail(email: string) {
    return this.users.find(u => u.email === email);
  }

  // Simple token generator (replace with real tokens/JWT in production)
  private generateToken(user: { id: number; email: string }) {
    const token = jwt.sign({ id: user.id, email: user.email }, 'mySecret', { expiresIn: '1h' });
    return token;
  }

  private generateResetPassWordToken(user: { id: number; email: string }) {
    const token = jwt.sign({ id: user.id, email: user.email }, 'resetPasswordSecret', { expiresIn: '1h' });
    return token;
  }

  verifyToken(token: string) {
    try {
      const decoded = jwt.verify(token, 'mySecret') as { id: number; email: string };
      return decoded;
    } catch (e) {
      return null;
    }
  }

  verifyResetPasswordToken(token: string) {
    try {
      const user = jwt.verify(token, 'resetPasswordSecret') as { id: number; email: string };
      
      if (!user) {
        return null;
      }
      return user;

    } catch (e) {
      return null;
    }
  }

  // Verify credentials and return token and user data (no password) or null
  login(email: string, password: string) {
    const user = this.findUserByEmail(email);
    if (!user || user.password !== password) {
      return null;
    }
    const token = this.generateToken(user);

    // store issued token for later validation
    this.tokens.set(token, user.id);

    console.log('User logged in:', user.email);

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  updateUser(id: number, UpdateUserDto: UpdateUserDto) {
    const idx = this.users.findIndex((i) => i.id === id);
    if (idx === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    const updated = { ...this.users[idx], ...UpdateUserDto };
    this.users[idx] = updated;
    return updated;
  }

  removeUser(id: number) {
    const idx = this.users.findIndex((i) => i.id === id);
    if (idx === -1) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    const [removed] = this.users.splice(idx, 1);
    return 'User removed: ' + removed.name;
  }

  resetPassword(email: string) {
    const user = this.findUserByEmail(email);
    if (!user) {
      return { message: 'If the email is registered, a reset link has been sent.' };
    }

    let token = this.generateResetPassWordToken(user);

    // Use the injected instance instead of calling a static method
    this.mailService.sendResetEmail(email, token);


    // In real app, generate a reset token and send email
    console.log(`Password reset requested for ${email}. (Simulated email sent)`);

    return { message: 'If the email is registered, a reset link has been sent.' };
  }
}
