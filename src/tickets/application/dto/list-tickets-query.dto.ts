import { Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import { TicketPriority } from "../../domain/ticket-priority";
import { TicketStatus } from "../../domain/ticket-status";

export class ListTicketsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "page debe ser un número entero." })
  @Min(1, { message: "page debe ser >= 1." })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "pageSize debe ser un número entero." })
  @Min(1, { message: "pageSize debe ser >= 1." })
  @Max(100, { message: "pageSize no puede ser mayor a 100." })
  pageSize?: number;

  @IsOptional()
  @IsEnum(TicketStatus, { message: "El estado no es válido." })
  status?: TicketStatus;

  @IsOptional()
  @IsEnum(TicketPriority, { message: "La prioridad no es válida." })
  priority?: TicketPriority;

  @IsOptional()
  @IsString({ message: "requesterId debe ser texto." })
  @MaxLength(191, { message: "requesterId es demasiado largo." })
  requesterId?: string;

  @IsOptional()
  @IsString({ message: "assigneeId debe ser texto." })
  @MaxLength(191, { message: "assigneeId es demasiado largo." })
  assigneeId?: string;

  @IsOptional()
  @IsString({ message: "q debe ser texto." })
  @MaxLength(200, { message: "q no puede superar 200 caracteres." })
  q?: string;
}
