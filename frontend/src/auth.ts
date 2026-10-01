import { jwtDecode } from "jwt-decode";

export interface User {
  id: string;
  userName: string;
  fullName: string;
  role: string;
}

// identity servisindeki TokenService'te eklediğimiz claim'ler
interface TokenPayload {
  userId: string;
  userName: string;
  fullName: string;
  role: string;
  exp: number; // bitiş zamanı (saniye)
}

export function readUser(token: string | null): User | null {
  if (!token) return null;

  try {
    const payload = jwtDecode<TokenPayload>(token);

    // Süresi dolmuşsa giriş yapılmamış say
    if (payload.exp * 1000 < Date.now()) return null;

    return { id: payload.userId, userName: payload.userName, fullName: payload.fullName, role: payload.role };
  } catch {
    return null; // bozuk token
  }
}