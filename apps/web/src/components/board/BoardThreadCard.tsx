import { T, useGT, useMessages } from "gt-react";
import { CheckIcon, FileTextIcon, MoreHorizontalIcon } from "lucide-react";
import type { DragEvent } from "react";

import { cn } from "../../lib/utils";
import { formatDateTimeTimestamp } from "../../timestampFormat";
import { Button } from "../ui/button";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";
import { BOARD_STATUS_LABEL } from "./boardCopy";
import type { BoardThreadItem } from "./boardStatus.logic";
import { BoardStatusMenu } from "./BoardStatusMenu";

export function BoardThreadCard({
  thread,
  selected,
  timestampFormat,
  onOpen,
  onMarkDone,
  onRestore,
  onMove,
  onDragStart,
}: {
  readonly thread: BoardThreadItem;
  readonly selected: boolean;
  readonly timestampFormat: "locale" | "12-hour" | "24-hour";
  readonly onOpen: () => void;
  readonly onMarkDone: () => void;
  readonly onRestore: () => void;
  readonly onMove: (status: BoardThreadItem["status"]) => void;
  readonly onDragStart: (event: DragEvent<HTMLElement>) => void;
}) {
  const gt = useGT();
  const m = useMessages();
  const done = thread.status === "done";

  return (
    <article
      data-board-thread={thread.key}
      draggable
      onDragStart={onDragStart}
      className={cn(
        "group relative rounded-xl border bg-card/80 p-3 shadow-xs/5 transition-colors",
        selected
          ? "border-primary/70 bg-primary/10"
          : "border-border/70 hover:border-border hover:bg-accent/40",
      )}
    >
      <button
        type="button"
        className="flex w-full cursor-pointer flex-col items-start gap-1.5 text-left"
        onClick={onOpen}
      >
        <span className="flex items-start gap-1.5 text-sm font-medium leading-5">
          <FileTextIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
          <span className="line-clamp-3">{thread.title}</span>
        </span>
        <span className="text-xs text-muted-foreground">{thread.providerLabel}</span>
        <span className="text-2xs text-muted-foreground/80">
          {formatDateTimeTimestamp(thread.updatedAt, timestampFormat)}
        </span>
      </button>
      <div className="absolute right-2 bottom-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <BoardStatusMenu
          status={thread.status}
          onSelect={onMove}
          trigger={
            <Button variant="ghost" size="icon-xs-pill" aria-label={gt`Move thread`}>
              <MoreHorizontalIcon />
            </Button>
          }
        />
        {done ? (
          <SharedTooltipTrigger
            label={gt`Restore thread`}
            render={
              <Button
                variant="secondary"
                size="xs"
                aria-label={gt`Restore thread`}
                onClick={(event) => {
                  event.stopPropagation();
                  onRestore();
                }}
              >
                <T>Restore</T>
              </Button>
            }
          />
        ) : (
          <SharedTooltipTrigger
            label={gt`Mark as done`}
            render={
              <Button
                variant="default"
                size="icon-sm-pill"
                aria-label={gt`Mark as done`}
                onClick={(event) => {
                  event.stopPropagation();
                  onMarkDone();
                }}
              >
                <CheckIcon />
              </Button>
            }
          />
        )}
      </div>
      <span className="sr-only">{m(BOARD_STATUS_LABEL[thread.status])}</span>
    </article>
  );
}
