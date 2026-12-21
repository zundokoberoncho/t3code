import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { T, useGT } from "gt-react";
import { Columns3Icon, KanbanIcon, PlusIcon, SearchIcon, Table2Icon } from "lucide-react";
import { useEffect } from "react";

import { isElectron } from "../../env";
import { workspaceAreaProps } from "../../lib/workspaceFocus";
import { useClientSettings } from "../../hooks/useSettings";
import { useStableCallback } from "../../hooks/useStableCallback";
import { Button } from "../ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "../ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { SidebarInset } from "../ui/sidebar";
import { Toggle, ToggleGroup } from "../ui/toggle-group";
import { WorkspacePageHeader } from "../WorkspacePageHeader";
import { isBoardThreadRunning } from "./boardStatus.logic";
import {
  setBoardStatusOverride,
  setBoardViewMode,
  toggleCollapsedProject,
  useBoardViewState,
} from "./boardStatusStore";
import { BoardKanban } from "./BoardKanban";
import { BoardTable } from "./BoardTable";
import { BoardThreadPane } from "./BoardThreadPane";
import { useBoardThreads } from "./useBoardThreads";

export interface BoardSearch {
  readonly layout?: "table";
  readonly query?: string;
  readonly envId?: string;
  readonly threadId?: string;
  readonly done?: true;
}

export function BoardPage() {
  const gt = useGT();
  const search = useSearch({ from: "/_chat/board" });
  const navigate = useNavigate();
  const timestampFormat = useClientSettings((settings) => settings.timestampFormat);
  const [state, setState] = useBoardViewState();
  const view = search.layout === "table" ? "table" : state.view;
  const query = search.query ?? "";
  const showDone = search.done === true || state.showDone;
  const threads = useBoardThreads(state, query);
  const visibleThreads = showDone
    ? threads.filter((thread) => thread.status === "done")
    : threads.filter((thread) => thread.status !== "done");
  const selectedKey = search.envId && search.threadId ? `${search.envId}:${search.threadId}` : null;

  const updateSearch = (next: BoardSearch) => {
    void navigate({ to: "/board", search: next, replace: true });
  };

  const closeThread = () => {
    updateSearch({
      ...(view === "table" ? { layout: "table" as const } : {}),
      ...(query ? { query } : {}),
      ...(showDone ? { done: true as const } : {}),
    });
  };
  const closeThreadStable = useStableCallback(closeThread);

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- listens for Escape on the window so the thread pane can close
  useEffect(() => {
    if (selectedKey === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      closeThreadStable();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedKey, closeThreadStable]);

  const openThread = (environmentId: string, threadId: string) => {
    updateSearch({
      ...(view === "table" ? { layout: "table" as const } : {}),
      ...(query ? { query } : {}),
      ...(showDone ? { done: true as const } : {}),
      envId: environmentId,
      threadId,
    });
  };

  const moveThread = (
    threadKey: string,
    status: (typeof threads)[number]["status"],
    running: boolean,
  ) => {
    if (running && status !== "in_progress") return;
    setState((current) => setBoardStatusOverride(current, threadKey, status));
  };

  return (
    <SidebarInset
      {...workspaceAreaProps("board", 1)}
      className="h-dvh min-h-0 overflow-hidden overscroll-y-none"
    >
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
          <WorkspacePageHeader electron={isElectron} className="border-b">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <KanbanIcon className="size-4 shrink-0 text-muted-foreground" />
              <h1 className="truncate text-sm font-medium">
                <T>Board</T>
              </h1>
            </div>
            <Button variant="ghost" size="sm" onClick={() => void navigate({ to: "/" })}>
              <T>Back to chat</T>
            </Button>
          </WorkspacePageHeader>
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b px-3 py-2">
            <ToggleGroup
              aria-label={gt`Board or table`}
              value={[view]}
              onValueChange={(next) => {
                const selected = next[0];
                if (selected !== "board" && selected !== "table") return;
                setState((current) => setBoardViewMode(current, selected));
                updateSearch({
                  ...(selected === "table" ? { layout: "table" as const } : {}),
                  ...(query ? { query } : {}),
                  ...(showDone ? { done: true as const } : {}),
                  ...(search.envId && search.threadId
                    ? { envId: search.envId, threadId: search.threadId }
                    : {}),
                });
              }}
            >
              <Toggle value="board">
                <Columns3Icon />
                <T>Board</T>
              </Toggle>
              <Toggle value="table">
                <Table2Icon />
                <T>Table</T>
              </Toggle>
            </ToggleGroup>
            <div className="min-w-48 flex-1">
              <InputGroup>
                <InputGroupAddon>
                  <SearchIcon aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  value={query}
                  placeholder={gt`Search threads`}
                  aria-label={gt`Search threads`}
                  onChange={(event) => {
                    const nextQuery = event.currentTarget.value;
                    updateSearch({
                      ...(view === "table" ? { layout: "table" as const } : {}),
                      ...(nextQuery ? { query: nextQuery } : {}),
                      ...(showDone ? { done: true as const } : {}),
                      ...(search.envId && search.threadId
                        ? { envId: search.envId, threadId: search.threadId }
                        : {}),
                    });
                  }}
                />
              </InputGroup>
            </div>
            <Button
              variant={showDone ? "default" : "outline"}
              size="sm"
              onClick={() => {
                const nextDone = !showDone;
                setState((current) => ({ ...current, showDone: nextDone }));
                updateSearch({
                  ...(view === "table" ? { layout: "table" as const } : {}),
                  ...(query ? { query } : {}),
                  ...(nextDone ? { done: true as const } : {}),
                });
              }}
            >
              <T>Done</T>
            </Button>
            <Button variant="outline" size="sm" onClick={() => void navigate({ to: "/new" })}>
              <PlusIcon />
              <T>New thread</T>
            </Button>
          </div>
          {visibleThreads.length === 0 && (view === "table" || query !== "" || showDone) ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>
                  {showDone ? <T>No done threads</T> : <T>No threads on the board</T>}
                </EmptyTitle>
                <EmptyDescription>
                  {showDone ? (
                    <T>Threads you mark as done show up here so you can restore them.</T>
                  ) : (
                    <T>Start a thread, or clear the search, to see it on the board.</T>
                  )}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : view === "table" ? (
            <BoardTable
              threads={visibleThreads}
              selectedKey={selectedKey}
              timestampFormat={timestampFormat}
              onOpen={(thread) => openThread(thread.environmentId, thread.threadId)}
              onMarkDone={(thread) =>
                setState((current) => setBoardStatusOverride(current, thread.key, "done"))
              }
              onRestore={(thread) =>
                setState((current) => setBoardStatusOverride(current, thread.key, null))
              }
              onMove={(thread, status) =>
                moveThread(thread.key, status, isBoardThreadRunning(thread.nativeStatus))
              }
            />
          ) : (
            <BoardKanban
              threads={visibleThreads}
              selectedKey={selectedKey}
              collapsedProjectKeys={state.collapsedProjectKeys}
              timestampFormat={timestampFormat}
              showDone={showDone}
              onOpen={(thread) => openThread(thread.environmentId, thread.threadId)}
              onMarkDone={(thread) =>
                setState((current) => setBoardStatusOverride(current, thread.key, "done"))
              }
              onRestore={(thread) =>
                setState((current) => setBoardStatusOverride(current, thread.key, null))
              }
              onMove={(thread, status) =>
                moveThread(thread.key, status, isBoardThreadRunning(thread.nativeStatus))
              }
              onToggleProject={(projectKey) =>
                setState((current) => toggleCollapsedProject(current, projectKey))
              }
            />
          )}
        </div>
        {search.envId && search.threadId ? (
          <div className="absolute inset-0 z-20 flex min-h-0 bg-background md:static md:z-auto md:w-[min(46%,720px)] md:min-w-[320px]">
            <BoardThreadPane
              environmentId={EnvironmentId.make(search.envId)}
              threadId={ThreadId.make(search.threadId)}
              onClose={closeThread}
            />
          </div>
        ) : null}
      </div>
    </SidebarInset>
  );
}
