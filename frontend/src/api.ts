const TOKEN_KEY = "token";

//localStoragedan token okunur ve yazılır
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function api(path: string, method = "GET", body?: object) {
  const headers: Record<string, string> = {};

  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let requestBody: string | FormData | undefined;
  if (body instanceof FormData) {
    // dosya yüklenirken tarayıcı content type ı ayarlıyor
    requestBody = body;
  } else if (body) {
    // fetch JSON için Content-Type eklemiyor manuel ekledik
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(path, { method, headers, body: requestBody });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message ?? "Bir hata oluştu.");
  }

  return data;
}