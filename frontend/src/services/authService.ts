import { api } from "../api";

//identity servisinde yazdığımız üç endpoint

export function register(userName: string, fullName: string, password: string, role: string) {
  return api("/api/auth/register", "POST", { userName, fullName, password, role });
}

export async function login(userName: string, password: string): Promise<string> {
  const data = await api("/api/auth/login", "POST", { userName, password });
  return data.token;
}

export function changePassword(currentPassword: string, newPassword: string) {
  return api("/api/auth/changepassword", "PUT", { currentPassword, newPassword });
}