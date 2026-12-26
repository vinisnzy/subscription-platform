import { SetMetadata } from "@nestjs/common";

import { UserRole } from "../../../generated/prisma/enums";

export const ROLES = "setRoles";
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES, roles);
