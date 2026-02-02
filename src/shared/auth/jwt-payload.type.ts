import { Role } from "../../users/domain/role";

export type JwtPayload = {
  sub: string; // userId
  email: string;
  role: Role;
};
  