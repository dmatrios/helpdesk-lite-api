import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { CreateUserDto } from './dto/create-user.dto';
import { UserRepository } from './ports/user-repository';
import { Role } from '../domain/role';

@Injectable()
export class UsersService {
  private readonly SALT_ROUNDS = 10;

  constructor(private readonly usersRepo: UserRepository) {}

  async findAll() {
    return this.usersRepo.findAll();
  }

  async findOne(id: string) {
    const user = await this.usersRepo.findById(id);
    if (!user) throw new NotFoundException('Usuario no encontrado.');
    return user;
  }

  async create(dto: CreateUserDto) {
    const role = dto.role ?? Role.REQUESTER;
    const passwordHash = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    try {
      return await this.usersRepo.create({
        email: dto.email,
        passwordHash,
        role,
      });
    } catch (e: any) {
      // Prisma unique constraint
      if (String(e?.code) === 'P2002') {
        throw new BadRequestException('El email ya está registrado.');
      }
      throw e;
    }
  }

  // (cuando ya quieras update, lo hacemos igual: si viene password, se hashea)
}
