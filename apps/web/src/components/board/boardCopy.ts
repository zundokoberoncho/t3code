import { msg, type Msg } from "gt-react";

import type { BoardStatus } from "./boardStatus.logic";

export const BOARD_STATUS_LABEL: Record<BoardStatus, string | Msg> = {
  hold: msg({ context: "board column" })`On hold`,
  in_progress: msg({ context: "board column" })`In progress`,
  needs_action: msg({ context: "board column" })`Needs action`,
  review: msg({ context: "board column" })`Review`,
  waiting: msg({ context: "board column" })`Waiting`,
  done: msg({ context: "board column" })`Done`,
};
