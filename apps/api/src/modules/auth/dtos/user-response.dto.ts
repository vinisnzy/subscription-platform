import { UserRole } from "../../../generated/prisma/enums";

export type UserResponseDto = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};
