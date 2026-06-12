export type UserRole = "admin" | "student" | null;

export function getRole(): UserRole {
  return localStorage.getItem("role") as UserRole;
}

export function setAuth(token: string, role: "admin" | "student") {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
}

export function clearAuth() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
}

export function isLoggedIn(): boolean {
  return !!localStorage.getItem("token");
}
