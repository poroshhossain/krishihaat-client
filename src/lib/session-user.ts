export type AppRole = "user" | "operator" | "admin";

/** Only non-sensitive identity/authorization fields ever leave this module. */
export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  isVerified: boolean;
  farmName?: string | null;
};

type SessionUserLike = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  isVerified?: boolean | null;
  farmName?: string | null;
};

export function toSafeUser(user: SessionUserLike): SafeUser {
  const role =
    user.role === "operator" || user.role === "admin" ? user.role : "user";
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role,
    isVerified: Boolean(user.isVerified),
    farmName: user.farmName ?? undefined,
  };
}
