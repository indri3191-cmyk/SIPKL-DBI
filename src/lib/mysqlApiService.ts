import {
  User,
  TempatPKL,
  Guru,
  Mentor,
  Student,
  JurnalHarian,
  JurnalMingguan,
  Attendance,
  Monitoring,
  Score,
  Reflection,
  SchoolSettings,
  KompetensiRPL
} from '../types';

export function isMysqlDriver(): boolean {
  return import.meta.env.VITE_DB_DRIVER === 'mysql';
}

export function getMysqlApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_MYSQL_API_URL as string | undefined) || './api';
  return configured.replace(/\/+$/, '');
}

// Bearer token is stored strictly in JS module memory (never localStorage/sessionStorage)
let inMemoryBearerToken: string | null = null;

export function setApiSessionToken(token: string | null): void {
  inMemoryBearerToken = token;
}

export function getApiSessionToken(): string | null {
  return inMemoryBearerToken;
}

function buildHeaders(includeAuth = true): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  };
  if (includeAuth && inMemoryBearerToken) {
    headers['Authorization'] = `Bearer ${inMemoryBearerToken}`;
  }
  return headers;
}

function buildEndpoint(params: Record<string, string>): string {
  const base = getMysqlApiBaseUrl();
  const qs = new URLSearchParams(params).toString();
  return `${base}/index.php?${qs}`;
}

export interface MysqlLoginResponse {
  ok: boolean;
  user?: User;
  token?: string;
  message?: string;
}

export interface MysqlBootstrapStatusResponse {
  ok: boolean;
  needs_bootstrap: boolean;
  message?: string;
}

export async function mysqlCheckBootstrapStatus(): Promise<MysqlBootstrapStatusResponse> {
  try {
    const res = await fetch(buildEndpoint({ action: 'bootstrap_status' }), {
      method: 'GET',
      headers: buildHeaders(false)
    });
    const data = await res.json();
    return {
      ok: Boolean(res.ok && data?.ok),
      needs_bootstrap: Boolean(data?.needs_bootstrap),
      message: data?.message
    };
  } catch (err) {
    console.warn('MySQL bootstrap status check error:', err);
    return { ok: false, needs_bootstrap: false, message: 'Tidak dapat menghubungi API MySQL hosting.' };
  }
}

export async function mysqlBootstrapAdmin(payload: {
  nama: string;
  email: string;
  password: string;
}): Promise<MysqlLoginResponse> {
  try {
    const res = await fetch(buildEndpoint({ action: 'bootstrap_admin' }), {
      method: 'POST',
      headers: buildHeaders(false),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok && data?.ok && data?.token && data?.user) {
      setApiSessionToken(data.token);
      return { ok: true, user: data.user as User, token: data.token as string };
    }
    return { ok: false, message: data?.message || 'Gagal mengaktifkan akun admin pertama.' };
  } catch (err) {
    console.error('MySQL bootstrap admin error:', err);
    return { ok: false, message: 'Gagal terhubung ke API MySQL hosting.' };
  }
}

export async function mysqlLogin(identifier: string, password: string): Promise<MysqlLoginResponse> {
  try {
    const res = await fetch(buildEndpoint({ action: 'login' }), {
      method: 'POST',
      headers: buildHeaders(false),
      body: JSON.stringify({ identifier, password })
    });
    const data = await res.json();
    if (res.ok && data?.ok && data?.token && data?.user) {
      setApiSessionToken(data.token);
      return { ok: true, user: data.user as User, token: data.token as string };
    }
    return { ok: false, message: data?.message || 'Email/NISN/NIP atau kata sandi salah.' };
  } catch (err) {
    console.error('MySQL login error:', err);
    return { ok: false, message: 'Gagal terhubung ke server MySQL hosting.' };
  }
}

export async function mysqlFetchCollection<T extends { id: string }>(collectionName: string): Promise<T[]> {
  try {
    const isPublicSettings = collectionName === 'school_settings';
    if (!isPublicSettings && !inMemoryBearerToken) {
      return [];
    }
    const res = await fetch(buildEndpoint({ collection: collectionName }), {
      method: 'GET',
      headers: buildHeaders(!isPublicSettings)
    });
    if (!res.ok) {
      console.warn(`MySQL fetchCollection HTTP ${res.status} on [${collectionName}]`);
      return [];
    }
    const data = await res.json();
    return Array.isArray(data?.items) ? (data.items as T[]) : [];
  } catch (error) {
    console.warn(`MySQL fetchCollection error on [${collectionName}]:`, error);
    return [];
  }
}

export async function mysqlSaveDocument<T extends { id: string }>(collectionName: string, data: T): Promise<void> {
  try {
    if (!inMemoryBearerToken) {
      console.warn(`MySQL saveDocument skipped on [${collectionName}/${data.id}]: not authenticated`);
      return;
    }
    const res = await fetch(buildEndpoint({ collection: collectionName }), {
      method: 'POST',
      headers: buildHeaders(true),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      console.error(`MySQL saveDocument error on [${collectionName}/${data.id}]:`, errBody?.message || res.status);
    }
  } catch (error) {
    console.error(`MySQL saveDocument error on [${collectionName}/${data.id}]:`, error);
  }
}

export async function mysqlRemoveDocument(collectionName: string, id: string): Promise<void> {
  try {
    if (!inMemoryBearerToken) {
      console.warn(`MySQL removeDocument skipped on [${collectionName}/${id}]: not authenticated`);
      return;
    }
    const res = await fetch(buildEndpoint({ collection: collectionName, id }), {
      method: 'DELETE',
      headers: buildHeaders(true)
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      console.error(`MySQL removeDocument error on [${collectionName}/${id}]:`, errBody?.message || res.status);
    }
  } catch (error) {
    console.error(`MySQL removeDocument error on [${collectionName}/${id}]:`, error);
  }
}

export type AnyEntity =
  | User
  | TempatPKL
  | Guru
  | Mentor
  | Student
  | JurnalHarian
  | JurnalMingguan
  | Attendance
  | Monitoring
  | Score
  | Reflection
  | SchoolSettings
  | KompetensiRPL;
