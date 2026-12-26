import type { HomeResponse, SettingsResponse, SyllabusResponse, TaskItem, TestResponse, TestResult, TopicResponse } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      signal,
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(json?.error?.message ?? "Something went wrong. Try again.", res.status);
  return json as T;
}

const S = "/api/v1/student";
const id = encodeURIComponent;

export type SettingsPatch = Partial<NonNullable<SettingsResponse["settings"]>> & { diagnostic_skipped?: true };

/** The one API client for the student app. */
export const api = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>("GET", path, undefined, signal),

  login: (b: { email: string; password: string }) => request("POST", "/api/v1/auth/login", b),
  signup: (b: { name: string; email: string; password: string }) =>
    request<{ ok: boolean; dev_verify_url?: string }>("POST", "/api/v1/auth/signup", b),
  logout: () => request("POST", "/api/v1/auth/logout", {}),
  forgotPassword: (b: { email: string }) =>
    request<{ ok: boolean; dev_reset_url?: string }>("POST", "/api/v1/auth/forgot-password", b),
  resetPassword: (b: { token: string; password: string }) => request("POST", "/api/v1/auth/reset-password", b),
  verifyEmail: (b: { token: string }) => request("POST", "/api/v1/auth/verify-email", b),

  saveSettings: (b: SettingsPatch) => request<SettingsResponse>("PATCH", `${S}/settings`, b),
  setDone: (nodeId: string, done: boolean) => request<{ done: boolean }>("PUT", `${S}/syllabus/${id(nodeId)}/done`, { done }),

  addTask: (b: { node_id: string; minutes: number }) => request<TaskItem>("POST", `${S}/tasks`, b),
  editTask: (taskId: string, b: { node_id: string; minutes: number }) => request<TaskItem>("PATCH", `${S}/tasks/${id(taskId)}`, b),
  completeTask: (taskId: string) => request("POST", `${S}/tasks/${id(taskId)}/complete`, {}),
  snoozeTask: (taskId: string, until: string | null) => request("POST", `${S}/tasks/${id(taskId)}/snooze`, { until }),

  startDiagnostic: () => request<{ attempt_id: string }>("POST", `${S}/tests`, { kind: "diagnostic" }),
  answer: (testId: string, question_id: string, chosen: number | null) =>
    request("POST", `${S}/tests/${id(testId)}/answer`, { question_id, chosen }),
  submitTest: (testId: string) => request("POST", `${S}/tests/${id(testId)}/submit`, {}),
};

export const paths = {
  settings: `${S}/settings`,
  home: `${S}/home`,
  topic: (nodeId: string) => `${S}/topics/${id(nodeId)}`,
  test: (testId: string) => `${S}/tests/${id(testId)}`,
  result: (testId: string) => `${S}/tests/${id(testId)}/result`,
  syllabus: (q: { exam_id?: string; paper_id?: string; version_id?: string } = {}) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `${S}/syllabus${params.size ? `?${params}` : ""}`;
  },
};

export type { HomeResponse, SettingsResponse, SyllabusResponse, TestResponse, TestResult, TopicResponse };
