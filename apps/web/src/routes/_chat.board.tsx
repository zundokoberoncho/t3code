import { createFileRoute } from "@tanstack/react-router";

import { BoardPage, type BoardSearch } from "../components/board/BoardPage";

export const Route = createFileRoute("/_chat/board")({
  validateSearch: (raw: Record<string, unknown>): BoardSearch => ({
    ...(raw.layout === "table" ? { layout: "table" as const } : {}),
    ...(typeof raw.query === "string" && raw.query.trim() ? { query: raw.query } : {}),
    ...(typeof raw.envId === "string" && raw.envId.trim() ? { envId: raw.envId } : {}),
    ...(typeof raw.threadId === "string" && raw.threadId.trim() ? { threadId: raw.threadId } : {}),
    ...(raw.done === true || raw.done === "true" ? { done: true as const } : {}),
  }),
  component: BoardPage,
});
