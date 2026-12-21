import {
  resolveThreadListStatus,
  type ThreadListStatus,
  type ThreadListStatusInput,
} from "@t3tools/client-runtime/state/thread-status";

export const BOARD_STATUSES = [
  "hold",
  "in_progress",
  "needs_action",
  "review",
  "waiting",
  "done",
] as const;

export type BoardStatus = (typeof BOARD_STATUSES)[number];

export const BOARD_COLUMNS = ["hold", "in_progress", "needs_action", "review", "waiting"] as const;

export type BoardColumn = (typeof BOARD_COLUMNS)[number];

export type BoardViewMode = "board" | "table";

export function boardThreadKey(environmentId: string, threadId: string): string {
  return `${environmentId}:${threadId}`;
}

export function nativeThreadStatus(thread: ThreadListStatusInput): ThreadListStatus {
  return resolveThreadListStatus(thread);
}

export function isBoardThreadRunning(status: ThreadListStatus): boolean {
  return status === "working" || status === "preparing";
}

export function autoBoardStatus(status: ThreadListStatus): BoardStatus {
  if (isBoardThreadRunning(status)) return "in_progress";
  if (
    status === "approval" ||
    status === "input" ||
    status === "action" ||
    status === "request" ||
    status === "failed" ||
    status === "limited"
  ) {
    return "needs_action";
  }
  if (status === "ready") return "review";
  return "waiting";
}

/**
 * Live T3 Code state wins for running and attention-needed threads. A stored
 * override covers the rest, including Done, until the thread starts again.
 */
export function resolveBoardStatus(
  native: ThreadListStatus,
  override: BoardStatus | undefined,
): BoardStatus {
  if (isBoardThreadRunning(native)) return "in_progress";
  if (autoBoardStatus(native) === "needs_action" && override !== "hold") return "needs_action";
  if (override !== undefined) return override;
  return autoBoardStatus(native);
}

export function threadMatchesBoardQuery(
  title: string,
  projectTitle: string,
  providerLabel: string,
  query: string,
): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === "") return true;
  return (
    title.toLowerCase().includes(needle) ||
    projectTitle.toLowerCase().includes(needle) ||
    providerLabel.toLowerCase().includes(needle)
  );
}

export interface BoardThreadItem {
  readonly key: string;
  readonly environmentId: string;
  readonly threadId: string;
  readonly projectKey: string;
  readonly projectTitle: string;
  readonly title: string;
  readonly providerLabel: string;
  readonly updatedAt: string;
  readonly nativeStatus: ThreadListStatus;
  readonly status: BoardStatus;
}

export interface BoardProjectGroup {
  readonly projectKey: string;
  readonly projectTitle: string;
  readonly threads: ReadonlyArray<BoardThreadItem>;
}

export function groupBoardThreadsByProject(
  threads: ReadonlyArray<BoardThreadItem>,
): ReadonlyArray<BoardProjectGroup> {
  const groups = new Map<string, { projectTitle: string; threads: BoardThreadItem[] }>();
  for (const thread of threads) {
    const existing = groups.get(thread.projectKey);
    if (existing) {
      existing.threads.push(thread);
    } else {
      groups.set(thread.projectKey, { projectTitle: thread.projectTitle, threads: [thread] });
    }
  }
  return [...groups.entries()]
    .map(([projectKey, group]) => ({
      projectKey,
      projectTitle: group.projectTitle,
      threads: group.threads.toSorted((left, right) =>
        right.updatedAt.localeCompare(left.updatedAt),
      ),
    }))
    .toSorted((left, right) => left.projectTitle.localeCompare(right.projectTitle));
}

export function countBoardStatuses(
  threads: ReadonlyArray<BoardThreadItem>,
): Record<BoardStatus, number> {
  const counts: Record<BoardStatus, number> = {
    hold: 0,
    in_progress: 0,
    needs_action: 0,
    review: 0,
    waiting: 0,
    done: 0,
  };
  for (const thread of threads) {
    counts[thread.status] += 1;
  }
  return counts;
}
