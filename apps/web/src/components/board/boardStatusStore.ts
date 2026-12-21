import * as Schema from "effect/Schema";

import { useLocalStorage } from "../../hooks/useLocalStorage";
import { BOARD_STATUSES, type BoardStatus, type BoardViewMode } from "./boardStatus.logic";

const BoardStatusSchema = Schema.Literals(BOARD_STATUSES);

const BoardViewStateSchema = Schema.Struct({
  overrides: Schema.Record(Schema.String, BoardStatusSchema),
  collapsedProjectKeys: Schema.Array(Schema.String),
  view: Schema.Literals(["board", "table"]),
  showDone: Schema.Boolean,
});

export type BoardViewState = typeof BoardViewStateSchema.Type;

const DEFAULT_BOARD_VIEW_STATE: BoardViewState = {
  overrides: {},
  collapsedProjectKeys: [],
  view: "board",
  showDone: false,
};

const STORAGE_KEY = "t3code.boardView.v1";

export function useBoardViewState(): [
  BoardViewState,
  (value: BoardViewState | ((current: BoardViewState) => BoardViewState)) => void,
] {
  return useLocalStorage(STORAGE_KEY, DEFAULT_BOARD_VIEW_STATE, BoardViewStateSchema);
}

export function setBoardStatusOverride(
  state: BoardViewState,
  threadKey: string,
  status: BoardStatus | null,
): BoardViewState {
  const overrides = { ...state.overrides };
  if (status === null) {
    delete overrides[threadKey];
  } else {
    overrides[threadKey] = status;
  }
  return { ...state, overrides };
}

export function toggleCollapsedProject(state: BoardViewState, projectKey: string): BoardViewState {
  const collapsed = new Set(state.collapsedProjectKeys);
  if (collapsed.has(projectKey)) collapsed.delete(projectKey);
  else collapsed.add(projectKey);
  return { ...state, collapsedProjectKeys: [...collapsed] };
}

export function setBoardViewMode(state: BoardViewState, view: BoardViewMode): BoardViewState {
  return { ...state, view };
}
