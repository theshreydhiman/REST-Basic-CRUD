import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly usersService: UsersService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Allow unauthenticated access to create and login endpoints
    if ((req.method === 'POST' && req.path === '/users') || (req.method === 'POST' && req.path === '/users/login')) {
      return next();
    }

    const authHeader = req.headers['authorization'] || req.headers['x-api-key'];
    if (!authHeader) {
      return res.status(401).json({ message: 'Unauthorized: missing credentials' });
    }

    // support "Bearer <token>" or raw api key header
    const token = typeof authHeader === 'string' && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader as string;

    // validate token using UsersService
    const user = this.usersService.verifyToken(token);
    console.log("Authenticated user:", user);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: invalid token' });
    }

    // attach user info for downstream middleware/controllers
    (req as any).user = { ...user, role: req.headers['x-user-role'] || 'user', token };
    next();
  }
}
