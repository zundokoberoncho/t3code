import { describe, expect, it } from "vite-plus/test";

import {
  autoBoardStatus,
  countBoardStatuses,
  groupBoardThreadsByProject,
  resolveBoardStatus,
  threadMatchesBoardQuery,
  type BoardThreadItem,
} from "./boardStatus.logic";

const item = (
  overrides: Partial<BoardThreadItem> & Pick<BoardThreadItem, "key">,
): BoardThreadItem => ({
  environmentId: "env",
  threadId: overrides.key,
  projectKey: "env:proj",
  projectTitle: "App",
  title: "Thread",
  providerLabel: "Codex",
  updatedAt: "2026-12-20T12:00:00.000Z",
  nativeStatus: "ready",
  status: "review",
  ...overrides,
});

describe("board status mapping", () => {
  it("puts running threads in progress and finished threads in review", () => {
    expect(autoBoardStatus("working")).toBe("in_progress");
    expect(autoBoardStatus("preparing")).toBe("in_progress");
    expect(autoBoardStatus("ready")).toBe("review");
    expect(autoBoardStatus("waiting")).toBe("waiting");
    expect(autoBoardStatus("approval")).toBe("needs_action");
    expect(autoBoardStatus("failed")).toBe("needs_action");
  });

  it("lets live running and attention states override a stored column", () => {
    expect(resolveBoardStatus("working", "done")).toBe("in_progress");
    expect(resolveBoardStatus("input", "review")).toBe("needs_action");
    expect(resolveBoardStatus("input", "hold")).toBe("hold");
    expect(resolveBoardStatus("ready", "done")).toBe("done");
    expect(resolveBoardStatus("ready", undefined)).toBe("review");
  });

  it("filters by title, project, or provider and groups by project", () => {
    expect(threadMatchesBoardQuery("Fix login", "App", "Codex", "log")).toBe(true);
    expect(threadMatchesBoardQuery("Fix login", "App", "Codex", "claude")).toBe(false);
    const grouped = groupBoardThreadsByProject([
      item({
        key: "a",
        projectKey: "env:b",
        projectTitle: "Beta",
        updatedAt: "2026-12-20T10:00:00.000Z",
      }),
      item({
        key: "b",
        projectKey: "env:a",
        projectTitle: "Alpha",
        updatedAt: "2026-12-20T11:00:00.000Z",
      }),
      item({
        key: "c",
        projectKey: "env:a",
        projectTitle: "Alpha",
        updatedAt: "2026-12-20T12:00:00.000Z",
      }),
    ]);
    expect(grouped.map((group) => group.projectTitle)).toEqual(["Alpha", "Beta"]);
    expect(grouped[0]?.threads.map((thread) => thread.key)).toEqual(["c", "b"]);
    expect(countBoardStatuses(grouped.flatMap((group) => group.threads)).review).toBe(3);
  });
});
