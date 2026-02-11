const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

async function parseJson(response) {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed (${response.status})`);
  }
  return response.json();
}

export async function login(email = "demo@fuelai.app") {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  return parseJson(response);
}

export async function logFood(payload) {
  const response = await fetch(`${API_BASE}/food/log`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJson(response);
}

export async function uploadInbody(payload) {
  const body = new FormData();
  body.append("userId", payload.userId || "demo-user");
  if (payload.rawText) body.append("rawText", payload.rawText);
  if (payload.file) body.append("file", payload.file);

  const response = await fetch(`${API_BASE}/inbody/upload`, {
    method: "POST",
    body
  });
  return parseJson(response);
}

export async function uploadCoros(payload) {
  const body = new FormData();
  body.append("userId", payload.userId || "demo-user");
  if (payload.rawText) body.append("rawText", payload.rawText);
  if (payload.file) body.append("file", payload.file);

  const response = await fetch(`${API_BASE}/coros/upload`, {
    method: "POST",
    body
  });
  return parseJson(response);
}

export async function getDailyNeeds(userId = "demo-user") {
  const response = await fetch(`${API_BASE}/daily/needs?userId=${encodeURIComponent(userId)}`);
  return parseJson(response);
}

export async function getWeeklySummary(userId = "demo-user") {
  const response = await fetch(`${API_BASE}/weekly/summary?userId=${encodeURIComponent(userId)}`);
  return parseJson(response);
}
