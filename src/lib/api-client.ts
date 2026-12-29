import type { HomeResponse, OverlapEvidenceResponse, OverlapGapsResponse, OverlapPlanPreviewResponse, OverlapResponse, PreviewResponse, RevisionResponse, SettingsResponse, SyllabusResponse, TaskItem, TestOptions, TestResponse, TestResult, TopicResponse } from "./types";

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
  resendVerification: () => request<{ dev_verify_url?: string }>("POST", "/api/v1/auth/resend-verification", {}),

  saveSettings: (b: SettingsPatch) => request<SettingsResponse>("PATCH", `${S}/settings`, b),
  setDone: (nodeId: string, done: boolean) => request<{ done: boolean }>("PUT", `${S}/syllabus/${id(nodeId)}/done`, { done }),

  addTask: (b: { node_id: string; minutes: number }) => request<TaskItem>("POST", `${S}/tasks`, b),
  editTask: (taskId: string, b: { node_id: string; minutes: number }) => request<TaskItem>("PATCH", `${S}/tasks/${id(taskId)}`, b),
  completeTask: (taskId: string) => request("POST", `${S}/tasks/${id(taskId)}/complete`, {}),
  snoozeTask: (taskId: string, until: string | null) => request("POST", `${S}/tasks/${id(taskId)}/snooze`, { until }),

  startDiagnostic: () => request<{ attempt_id: string }>("POST", `${S}/tests`, { kind: "diagnostic" }),
  startMock: () => request<{ attempt_id: string }>("POST", `${S}/tests`, { kind: "mock" }),
  startPractice: (b: { node_ids: string[]; sources: string[]; count: number; minutes: number | null; accept_fewer: boolean }) =>
    request<{ attempt_id: string }>("POST", `${S}/tests`, { kind: "practice", ...b }),
  previewTest: (b: { node_ids: string[]; sources: string[] }) => request<PreviewResponse>("POST", `${S}/tests/preview`, b),
  answer: (testId: string, question_id: string, chosen: number | null, marked?: boolean) =>
    request("POST", `${S}/tests/${id(testId)}/answer`, { question_id, chosen, marked }),
  submitTest: (testId: string) => request("POST", `${S}/tests/${id(testId)}/submit`, {}),

  review: (b: { item_id: string; event_id: string; remembered: boolean }) =>
    request<{ due_at: string; streak: number }>("POST", `${S}/revision/reviews`, b),
  snoozeRevision: (itemId: string, until: string | null) => request("POST", `${S}/revision/${id(itemId)}/snooze`, { until }),

  previewOverlapPlan: (b: { node_ids: string[]; confirm?: boolean }) =>
    request<OverlapPlanPreviewResponse>("POST", `${S}/overlap/plan-preview`, b),
};

export const paths = {
  settings: `${S}/settings`,
  home: `${S}/home`,
  testOptions: `${S}/tests/options`,
  revision: `${S}/revision/due`,
  overlap: (q?: string | { target_exam_id?: string; source_paper?: string; target_paper?: string; node_id?: string }) => {
    if (!q) return `${S}/overlap`;
    if (typeof q === "string") return `${S}/overlap?target_exam_id=${id(q)}`;
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `${S}/overlap${params.size ? `?${params}` : ""}`;
  },
  overlapEvidence: (q: { node_id: string; target_exam_id?: string; source_paper?: string; target_paper?: string }) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `${S}/overlap/evidence?${params}`;
  },
  overlapGaps: (q?: { target_exam_id?: string; source_paper?: string; target_paper?: string; node_id?: string }) => {
    const params = new URLSearchParams(Object.entries(q ?? {}).filter(([, v]) => v) as [string, string][]);
    return `${S}/overlap/gaps${params.size ? `?${params}` : ""}`;
  },
  topic: (nodeId: string) => `${S}/topics/${id(nodeId)}`,
  test: (testId: string) => `${S}/tests/${id(testId)}`,
  result: (testId: string) => `${S}/tests/${id(testId)}/result`,
  syllabus: (q: { exam_id?: string; paper_id?: string; version_id?: string } = {}) => {
    const params = new URLSearchParams(Object.entries(q).filter(([, v]) => v) as [string, string][]);
    return `${S}/syllabus${params.size ? `?${params}` : ""}`;
  },
};

export type { HomeResponse, OverlapEvidenceResponse, OverlapGapsResponse, OverlapPlanPreviewResponse, OverlapResponse, RevisionResponse, SettingsResponse, TestOptions, SyllabusResponse, TestResponse, TestResult, TopicResponse };
