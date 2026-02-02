import { Role } from "../../domain/role";

export class UserResponseDto {
  id!: string;
  email!: string;
  role!: Role;
  isActive!: boolean;
  createdAt!: Date;
  updatedAt!: Date;
}
