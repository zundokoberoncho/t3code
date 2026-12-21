import { T, useGT, useMessages } from "gt-react";
import { CheckIcon } from "lucide-react";

import { cn } from "../../lib/utils";
import { formatDateTimeTimestamp } from "../../timestampFormat";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";
import { BOARD_STATUS_LABEL } from "./boardCopy";
import type { BoardThreadItem } from "./boardStatus.logic";
import { BoardStatusMenu } from "./BoardStatusMenu";

export function BoardTable({
  threads,
  selectedKey,
  timestampFormat,
  onOpen,
  onMarkDone,
  onRestore,
  onMove,
}: {
  readonly threads: ReadonlyArray<BoardThreadItem>;
  readonly selectedKey: string | null;
  readonly timestampFormat: "locale" | "12-hour" | "24-hour";
  readonly onOpen: (thread: BoardThreadItem) => void;
  readonly onMarkDone: (thread: BoardThreadItem) => void;
  readonly onRestore: (thread: BoardThreadItem) => void;
  readonly onMove: (thread: BoardThreadItem, status: BoardThreadItem["status"]) => void;
}) {
  const gt = useGT();
  const m = useMessages();

  return (
    <ScrollArea className="min-h-0 flex-1" scrollFade>
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead className="sticky top-0 bg-background/95 text-left text-xs text-muted-foreground">
          <tr className="border-b">
            <th className="px-3 py-2 font-medium">
              <T>Thread</T>
            </th>
            <th className="px-3 py-2 font-medium">
              <T>Project</T>
            </th>
            <th className="px-3 py-2 font-medium">
              <T>Provider</T>
            </th>
            <th className="px-3 py-2 font-medium">
              <T>Status</T>
            </th>
            <th className="px-3 py-2 font-medium">
              <T>Updated</T>
            </th>
            <th className="px-3 py-2 font-medium">
              <span className="sr-only">
                <T>Actions</T>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {threads.map((thread) => (
            <tr
              key={thread.key}
              className={cn(
                "group border-b border-border/50 hover:bg-accent/30",
                thread.key === selectedKey && "bg-primary/15 ring-1 ring-inset ring-primary/40",
              )}
            >
              <td className="px-3 py-2">
                <button
                  type="button"
                  className="cursor-pointer text-left font-medium hover:underline"
                  onClick={() => onOpen(thread)}
                >
                  {thread.title}
                </button>
              </td>
              <td className="px-3 py-2 text-muted-foreground">{thread.projectTitle}</td>
              <td className="px-3 py-2 text-muted-foreground">{thread.providerLabel}</td>
              <td className="px-3 py-2">
                <BoardStatusMenu
                  status={thread.status}
                  onSelect={(status) => onMove(thread, status)}
                  trigger={
                    <Button variant="outline" size="xs">
                      {m(BOARD_STATUS_LABEL[thread.status])}
                    </Button>
                  }
                />
              </td>
              <td className="px-3 py-2 text-muted-foreground">
                {formatDateTimeTimestamp(thread.updatedAt, timestampFormat)}
              </td>
              <td className="px-3 py-2">
                {thread.status === "done" ? (
                  <Button variant="ghost" size="xs" onClick={() => onRestore(thread)}>
                    <T>Restore</T>
                  </Button>
                ) : (
                  <SharedTooltipTrigger
                    label={gt`Mark as done`}
                    render={
                      <Button
                        variant="ghost"
                        size="icon-xs-pill"
                        aria-label={gt`Mark as done`}
                        onClick={() => onMarkDone(thread)}
                      >
                        <CheckIcon />
                      </Button>
                    }
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}
