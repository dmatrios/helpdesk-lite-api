import { Role } from '../../domain/role';

export type UserPublic = {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type UserWithPassword = UserPublic & {
  passwordHash: string;
};

export type CreateUserData = {
  email: string;
  passwordHash: string;
  role: Role;
};

export type UpdateUserData = {
  email?: string;
  passwordHash?: string;
  role?: Role;
  isActive?: boolean;
};

export abstract class UserRepository {
  abstract findAll(): Promise<any[]>;
  abstract findById(id: string): Promise<any | null>;

  // ✅ necesario para login (incluye passwordHash)
  abstract findByEmailWithPassword(email: string): Promise<any | null>;

  abstract create(data: any): Promise<any>;
  abstract update(id: string, data: any): Promise<any>;
  abstract delete(id: string): Promise<any>;
}
