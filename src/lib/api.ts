import type { AuthSession, LoginPayload, RegisterPayload, RegisterResponse } from '../types/auth';
import type { Lead, LeadPayload, LeadQueryParams, LeadsResponse } from '../types/lead';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

type RequestOptions = {
  query?: Record<string, string | number | undefined>;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  accessToken?: string;
};

type ApiErrorShape = {
  error?: string;
};

function buildUrl(path: string, query?: Record<string, string | number | undefined>) {
  const url = new URL(path, API_BASE_URL);

  if (!query) {
    return url.toString();
  }

  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === '' || Number.isNaN(value)) {
      return;
    }

    url.searchParams.set(key, String(value));
  });

  return url.toString();
}

function getErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === 'object' && payload !== null && 'error' in payload) {
    const message = (payload as ApiErrorShape).error;
    if (message) {
      return message;
    }
  }

  return `Request failed with status ${status}`;
}

function parseJsonPayload(text: string): unknown {
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers();

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (options.accessToken) {
    headers.set('Authorization', `Bearer ${options.accessToken}`);
  }

  const response = await fetch(buildUrl(path, options.query), {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const payload = parseJsonPayload(text);

  if (!response.ok) {
    throw new Error(getErrorMessage(payload, response.status));
  }

  return payload as T;
}

export function registerUser(payload: RegisterPayload) {
  return request<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export function loginUser(payload: LoginPayload) {
  return request<AuthSession>('/api/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function getLeads(accessToken: string, query: LeadQueryParams) {
  return request<LeadsResponse>('/api/leads', {
    query: {
      status: query.status,
      source: query.source,
      search: query.search,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    },
    accessToken,
  });
}

export function getLeadById(accessToken: string, leadId: string) {
  return request<Lead>(`/api/leads/${leadId}`, { accessToken });
}

export function createLead(accessToken: string, payload: LeadPayload) {
  return request<Lead>('/api/leads', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

export function updateLead(accessToken: string, leadId: string, payload: LeadPayload) {
  return request<Lead>(`/api/leads/${leadId}`, {
    method: 'PUT',
    accessToken,
    body: payload,
  });
}

export function deleteLead(accessToken: string, leadId: string) {
  return request<void>(`/api/leads/${leadId}`, {
    method: 'DELETE',
    accessToken,
  });
}
