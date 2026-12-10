export type ManagedUserRole = "CLIENT" | "SELLER" | "ADMIN" | "SUPERADMIN";

export type ManagedUserIdentity = {
  id: string;
  role: ManagedUserRole;
};

export function canDeleteUser(actor: ManagedUserIdentity, target: ManagedUserIdentity): boolean {
  if (actor.id === target.id || target.role === "SUPERADMIN") return false;
  if (target.role === "ADMIN") return actor.role === "SUPERADMIN";
  return actor.role === "ADMIN" || actor.role === "SUPERADMIN";
}
