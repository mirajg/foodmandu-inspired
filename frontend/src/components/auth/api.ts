
export type AccountRole = "user" | "partner";
export type LoginPayload = { email: string; password: string };
export type RegisterPayload = LoginPayload & { name: string; phone: string; restaurantName?: string; address?: string };
type AuthResponse = { message?: string };
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export async function authenticate(action: "login" | "register", role: AccountRole, payload: LoginPayload | RegisterPayload): Promise<string> {
  const partnerPath = role === "partner" ? "/partner" : "";
  const response = await fetch(`${apiUrl}/auth/${action}${partnerPath}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const data = (await response.json().catch(() => ({}))) as AuthResponse;
  if (!response.ok) throw new Error(data.message ?? "Something went wrong. Please try again.");
  return data.message ?? "You are all set.";
}
