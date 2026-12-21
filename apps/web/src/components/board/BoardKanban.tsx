import { useMessages } from "gt-react";
import { ChevronDownIcon } from "lucide-react";
import { useEffect, type DragEvent } from "react";

import { cn } from "../../lib/utils";
import { ScrollArea } from "../ui/scroll-area";
import { BOARD_STATUS_LABEL } from "./boardCopy";
import {
  BOARD_COLUMNS,
  groupBoardThreadsByProject,
  type BoardStatus,
  type BoardThreadItem,
} from "./boardStatus.logic";
import { BoardThreadCard } from "./BoardThreadCard";

const COLUMN_DOT: Record<BoardStatus, string> = {
  hold: "bg-warning",
  in_progress: "bg-info",
  needs_action: "bg-destructive",
  review: "bg-primary",
  waiting: "bg-muted-foreground",
  done: "bg-success",
};

export function BoardKanban({
  threads,
  selectedKey,
  collapsedProjectKeys,
  timestampFormat,
  showDone,
  onOpen,
  onMarkDone,
  onRestore,
  onMove,
  onToggleProject,
}: {
  readonly threads: ReadonlyArray<BoardThreadItem>;
  readonly selectedKey: string | null;
  readonly collapsedProjectKeys: ReadonlyArray<string>;
  readonly timestampFormat: "locale" | "12-hour" | "24-hour";
  readonly showDone: boolean;
  readonly onOpen: (thread: BoardThreadItem) => void;
  readonly onMarkDone: (thread: BoardThreadItem) => void;
  readonly onRestore: (thread: BoardThreadItem) => void;
  readonly onMove: (thread: BoardThreadItem, status: BoardThreadItem["status"]) => void;
  readonly onToggleProject: (projectKey: string) => void;
}) {
  const m = useMessages();
  const collapsed = new Set(collapsedProjectKeys);
  const columns: ReadonlyArray<BoardStatus> = showDone ? ["done"] : BOARD_COLUMNS;

  const dropOnColumn = (column: BoardStatus, event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    const key = event.dataTransfer.getData("text/plain");
    const thread = threads.find((entry) => entry.key === key);
    if (thread) onMove(thread, column);
  };

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- scrolls the selected card into the shared board scroller
  useEffect(() => {
    if (selectedKey === null) return;
    document
      .querySelector(`[data-board-thread="${CSS.escape(selectedKey)}"]`)
      ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [selectedKey]);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ScrollArea className="min-h-0 flex-1" scrollFade>
        <div className="flex min-h-full min-w-max flex-col px-3 pt-3 pb-3">
          <div className="sticky top-0 z-10 flex gap-2 bg-background pb-2">
            {columns.map((column) => {
              const count = threads.filter((thread) => thread.status === column).length;
              return (
                <div
                  key={column}
                  className="flex min-w-52 flex-1 items-center gap-2 rounded-full border border-border/60 bg-muted/30 px-3 py-1.5 text-xs"
                >
                  <span className={cn("size-2 rounded-full", COLUMN_DOT[column])} />
                  <span className="font-medium">{m(BOARD_STATUS_LABEL[column])}</span>
                  <span className="ml-auto tabular-nums text-muted-foreground">{count}</span>
                </div>
              );
            })}
          </div>
          <div className="flex min-h-full flex-1 gap-2">
            {columns.map((column) => {
              const columnThreads = threads.filter((thread) => thread.status === column);
              const groups = groupBoardThreadsByProject(columnThreads);
              return (
                <section
                  key={column}
                  className="flex min-w-52 shrink-0 flex-1 flex-col gap-2 rounded-xl bg-muted/15 p-2"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => dropOnColumn(column, event)}
                >
                  {groups.map((group) => {
                    const expanded = !collapsed.has(`${column}:${group.projectKey}`);
                    return (
                      <div key={group.projectKey} className="flex flex-col gap-2">
                        <button
                          type="button"
                          className="flex cursor-pointer items-center gap-1.5 px-1 text-left text-xs text-muted-foreground"
                          onClick={() => onToggleProject(`${column}:${group.projectKey}`)}
                        >
                          <ChevronDownIcon
                            className={cn(
                              "size-3.5 transition-transform",
                              !expanded && "-rotate-90",
                            )}
                          />
                          <span className="truncate font-medium text-primary">
                            {group.projectTitle}
                          </span>
                          <span className="tabular-nums">{group.threads.length}</span>
                        </button>
                        {expanded
                          ? group.threads.map((thread) => (
                              <BoardThreadCard
                                key={thread.key}
                                thread={thread}
                                selected={thread.key === selectedKey}
                                timestampFormat={timestampFormat}
                                onOpen={() => onOpen(thread)}
                                onMarkDone={() => onMarkDone(thread)}
                                onRestore={() => onRestore(thread)}
                                onMove={(status) => onMove(thread, status)}
                                onDragStart={(event) => {
                                  event.dataTransfer.setData("text/plain", thread.key);
                                  event.dataTransfer.effectAllowed = "move";
                                }}
                              />
                            ))
                          : null}
                      </div>
                    );
                  })}
                </section>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
