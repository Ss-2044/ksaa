import type { Role } from "@prisma/client";

export type Action =
  | "view"
  | "gateways:manage"
  | "routing:manage"
  | "developers:manage"
  | "settings:manage"
  | "members:manage"
  | "payments:export";

const matrix: Record<Role, Action[]> = {
  OWNER: ["view", "gateways:manage", "routing:manage", "developers:manage", "settings:manage", "members:manage", "payments:export"],
  ADMIN: ["view", "gateways:manage", "routing:manage", "developers:manage", "settings:manage", "payments:export"],
  DEVELOPER: ["view", "developers:manage", "payments:export"],
  VIEWER: ["view"],
};

export const can = (role: Role, action: Action) => matrix[role].includes(action);
