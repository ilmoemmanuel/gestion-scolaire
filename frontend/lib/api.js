export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Transforme la réponse d'erreur de FastAPI (texte ou liste d'erreurs Pydantic) en message lisible.
function message(detail) {
  if (!detail) return "Une erreur est survenue.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((e) => `${(e.loc || []).slice(1).join(" › ")} : ${e.msg}`).join(" ; ");
  return JSON.stringify(detail);
}

export async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`; // jeton JWT dans l'en-tête Authorization
  let r;
  try {
    r = await fetch(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error("Le serveur est injoignable. Vérifiez que l'API est démarrée.");
  }
  if (r.status === 401 && path !== "/auth/login") {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("Session expirée, veuillez vous reconnecter.");
  }
  if (r.status === 204) return null;
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new Error(message(data?.detail));
  return data;
}

export const aujourdhui = () => new Date().toISOString().slice(0, 10);
