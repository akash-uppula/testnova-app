// Response shapes shared by the route handlers and the API client.

export const LANGUAGES = { en: "English", te: "తెలుగు (Telugu)", hi: "हिन्दी (Hindi)" } as const;
export type Language = keyof typeof LANGUAGES;

export const LEVELS = {
  beginner: "Beginner",
  some_preparation: "Some preparation",
  repeat_attempt: "Repeat attempt",
} as const;
export type Level = keyof typeof LEVELS;

export type Option = { id: string; name: string };

export type SettingsResponse = {
  onboarded: boolean;
  settings: {
    exam_id: string;
    secondary_exam_id: string | null;
    language: Language;
    level: Level;
    daily_goal_hours: number;
  } | null;
  diagnostic: { state: "not_started" | "in_progress" | "submitted" | "skipped"; attempt_id: string | null };
  starter_task: TaskItem | null;
  exams: Option[];
};

export type TaskItem = {
  /** source:id, unique across every module that feeds Today */
  key: string;
  id: string;
  source: string;
  activity: "attempt" | "revision" | "study";
  title: string;
  node_id: string | null;
  minutes: number;
  reason: string;
  due_at: string | null;
  snoozed_until: string | null;
  created_at: string;
  destination: string;
  is_fixture: boolean;
  editable: boolean;
};

export type HomeResponse = {
  generated_at: string;
  exam: Option;
  daily_goal_minutes: number;
  planned_minutes: number;
  done_minutes: number;
  language: Language;
  items: TaskItem[];
  snoozed: TaskItem[];
  practice: { title: string; description: string } | null;
};

export type SyllabusNodeDto = {
  id: string;
  parent_id: string | null;
  kind: "official_heading" | "editorial_topic";
  title: string;
  /** True when the preferred language has no title and English is shown. */
  fallback: boolean;
  search_terms: string[];
  review_status: "reviewed" | "unreviewed";
  official_ref: string | null;
  is_leaf: boolean;
  done: boolean;
  change: "moved" | "remapped" | "unresolved" | null;
  change_note: string | null;
};

export type SyllabusResponse = {
  exams: (Option & { papers: (Option & { versions: { id: string; label: string; is_current: boolean }[] })[] })[];
  selected: { exam_id: string; paper_id: string; version_id: string };
  version: { label: string; is_current: boolean; is_demo: boolean; source_title: string; source_url: string };
  language: Language;
  nodes: SyllabusNodeDto[];
  counts: { reviewed_leaves: number; reviewed_done: number; unreviewed_leaves: number; unresolved: number };
};

export type TopicResponse = {
  id: string;
  title: string;
  fallback: boolean;
  language: Language;
  summary: string | null;
  summary_fallback: boolean;
  minutes: number;
  breadcrumbs: { id: string; title: string }[];
  kind: "official_heading" | "editorial_topic";
  review_status: "reviewed" | "unreviewed";
  official_ref: string | null;
  source: { title: string; url: string; version_label: string; is_demo: boolean };
  is_leaf: boolean;
  done: boolean;
  tested: { asked: number; correct: number };
  pending_tasks: { id: string; activity: "study" | "revision"; minutes: number }[];
};

export type TestKind = "diagnostic" | "practice" | "mock";
export type Marking = { right: number; wrong: number };

export type TestOptions = {
  exam: Option;
  topics: { node_id: string; title: string; chapter: string; available: number }[];
  sources: string[];
  available: number;
  mock: { questions: number; minutes: number; marks_right: number; marks_wrong: number };
  open: { id: string; title: string }[];
};
export type PreviewResponse = { available: number };

export type RevisionDto = {
  id: string; node_id: string; title: string; summary: string | null; due_at: string; streak: number;
  is_demo: boolean; snoozed_until: string | null;
};
export type RevisionResponse = {
  overdue: RevisionDto[]; today: RevisionDto[]; upcoming: RevisionDto[]; snoozed: RevisionDto[];
  left_today: number; daily_limit: number;
};

export type OverlapSummaryDto = {
  target_leaves: number;
  reviewed_leaves: number;
  shared: number;
  needs_adaptation: number;
  target_only: number;
  unreviewed: number;
  review_complete: boolean;
  overlap_percent: number | null;
};

export type OverlapTopicDto = {
  node_id: string;
  title: string;
  breadcrumbs: string[];
  search_terms: string[];
  group: "shared" | "adaptation" | "target_only" | "unreviewed";
  matches: { node_id: string; title: string }[];
  evidence: "studied" | "tested" | "unknown";
  studied: boolean;
  assessed: boolean;
  verified_questions: number;
};

export type OverlapExamDto = Option & {
  papers: (Option & { versions: { id: string; label: string; is_current: boolean }[] })[];
};

export type OverlapResponse = {
  data_kind: "synthetic_fixture";
  mapping_version: string;
  source: Option;
  target: Option | null;
  exams: OverlapExamDto[];
  selected: {
    source_exam_id: string;
    source_paper_id: string | null;
    source_version_id: string | null;
    source_version_label: string | null;
    target_exam_id: string | null;
    target_paper_id: string | null;
    target_version_id: string | null;
    target_version_label: string | null;
    scope_node_id: string | null;
  };
  summary: OverlapSummaryDto;
  student_transfer: {
    shared_studied: number;
    shared_assessed: number;
    remaining_target_leaves: number;
    has_unreviewed: boolean;
  };
  branches: {
    id: string;
    title: string;
    /** Null until every topic in the branch is reviewed. */
    shared_percent: number | null;
    counts: OverlapSummaryDto;
    topics: OverlapTopicDto[];
  }[];
};

export type OverlapEvidenceResponse = {
  data_kind: "synthetic_fixture";
  node_id: string;
  title: string;
  group: "shared" | "adaptation" | "target_only" | "unreviewed";
  review_status: "reviewed" | "unreviewed";
  mapping_version: string;
  source_version: string | null;
  target_version: string | null;
  is_demo: boolean;
  records: {
    source_node_id: string;
    source_title: string;
    relation: "shared" | "adaptation";
    review_status: "reviewed" | "unreviewed";
    rationale: string | null;
    source_locator: string | null;
    target_locator: string | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    is_demo: boolean;
  }[];
  questions: {
    id: string;
    stem: string;
    source_label: string;
    source_ref: string;
    key_status: string;
    origin: string;
  }[];
  practice_node_ids: string[];
};

export type OverlapGapItemDto = {
  node_id: string;
  title: string;
  branch_title: string;
  group: "shared" | "adaptation" | "target_only" | "unreviewed";
  minutes: number;
  action_kind: "learn" | "adapt" | "target_only" | "review_pending";
  already_planned: boolean;
};

export type OverlapGapsResponse = {
  data_kind: "synthetic_fixture";
  remaining_count: number;
  has_unreviewed: boolean;
  items: OverlapGapItemDto[];
};

export type OverlapPlanPreviewResponse = {
  confirmed: boolean;
  primary_plan_unchanged: boolean;
  total_minutes: number;
  added: number;
  skipped: number;
  items: { node_id: string; title: string; minutes: number; already_planned: boolean }[];
};

export type TestResponse = {
  id: string;
  kind: TestKind;
  title: string;
  marking: Marking | null;
  seconds_left: number | null;
  exam: Option;
  status: "in_progress" | "submitted";
  language: Language;
  questions: {
    id: string;
    stem: string;
    options: string[];
    fallback: boolean;
    source_label: string;
    chosen: number | null;
    marked: boolean;
  }[];
};

export type TestResult = {
  id: string;
  language: Language;
  kind: TestKind;
  title: string;
  timed_out: boolean;
  marks: (Marking & { score: number; max: number }) | null;
  exam: Option;
  score: { correct: number; wrong: number; blank: number; total: number };
  topics: { node_id: string; title: string; asked: number; correct: number; wrong: number; blank: number }[];
  unknown: { node_id: string; title: string }[];
  review: {
    question_id: string;
    stem: string;
    options: string[];
    chosen: number | null;
    correct_index: number;
    explanation: string;
    source_ref: string;
    source_label: string;
  }[];
  suggested: TaskItem | null;
};
