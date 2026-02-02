import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import { TicketPriority } from "../../domain/ticket-priority";

export class CreateTicketDto {
  @IsString({ message: "El asunto es obligatorio." })
  @MinLength(3, { message: "El asunto debe tener al menos 3 caracteres." })
  @MaxLength(120, { message: "El asunto no puede superar 120 caracteres." })
  subject!: string;

  @IsString({ message: "La descripción es obligatoria." })
  @MinLength(10, { message: "La descripción debe tener al menos 10 caracteres." })
  description!: string;

  @IsOptional()
  @IsEnum(TicketPriority, { message: "La prioridad no es válida." })
  priority?: TicketPriority;
}
