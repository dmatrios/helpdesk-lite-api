import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../../domain/role';

export class CreateUserDto {
  @IsEmail({}, { message: 'El email no tiene un formato válido.' })
  email!: string;

  @IsString({ message: 'La contraseña es obligatoria.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  password!: string;

  @IsOptional()
  @IsEnum(Role, { message: 'El rol no es válido.' })
  role?: Role;
}
