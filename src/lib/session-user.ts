export type AppRole = "user" | "operator" | "admin";

/** Only non-sensitive identity/authorization fields ever leave this module. */
export type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  isVerified: boolean;
  image?: string | null;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
  farmName?: string | null;
};

type SessionUserLike = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  isVerified?: boolean | null;
  image?: string | null;
  phone?: string | null;
  district?: string | null;
  address?: string | null;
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
    image: user.image ?? undefined,
    phone: user.phone ?? undefined,
    district: user.district ?? undefined,
    address: user.address ?? undefined,
    farmName: user.farmName ?? undefined,
  };
}
