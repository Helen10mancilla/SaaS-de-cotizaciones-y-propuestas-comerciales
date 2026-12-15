import { auth } from "@/auth";

export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}

export function canManage(role: string) {
  return role === "OWNER" || role === "ADMIN";
}