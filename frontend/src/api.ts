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

// dosyayı indirirken doğrulama için token kullanılır doğrulamadan sonra a elementi üzerinden indirme sağlanır
export async function downloadFile(path: string, fileName: string) {
  const token = getToken();
  const response = await fetch(path, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error("Dosya indirilemedi.");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}