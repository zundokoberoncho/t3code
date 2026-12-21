import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import type { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { T, useGT } from "gt-react";
import { Maximize2Icon, XIcon } from "lucide-react";

import { ComposerHandleContext } from "../../composerHandleContext";
import type { SideChatParentPanel } from "../../lib/sideChatPane";
import { useQuietThreadShell } from "../../state/entities";
import { useEnvironmentShellHasSnapshot } from "../../state/shell";
import { useThreadPopout } from "../../threadPopoutStore";
import { buildThreadRouteParams } from "../../threadRoutes";
import ChatView from "../ChatView";
import { PoppedOutThreadState } from "../ThreadPopoutHost";
import { BackgroundThreadContext } from "../chat/backgroundThread";
import { Button } from "../ui/button";
import { Kbd } from "../ui/kbd";

export function BoardThreadPane({
  environmentId,
  threadId,
  onClose,
}: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
  readonly onClose: () => void;
}) {
  const gt = useGT();
  const navigate = useNavigate();
  const threadRef = scopeThreadRef(environmentId, threadId);
  const shell = useQuietThreadShell(threadRef);
  const snapshotLoaded = useEnvironmentShellHasSnapshot(environmentId);
  const poppedOut = useThreadPopout(threadRef) !== undefined;
  const openFull = () =>
    void navigate({ to: "/$environmentId/$threadId", params: buildThreadRouteParams(threadRef) });
  const panel: SideChatParentPanel = {
    hostRef: threadRef,
    openToolDiff: openFull,
    runShellCommand: openFull,
  };

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col border-l bg-background">
      <header className="flex h-[var(--workspace-topbar-height)] shrink-0 items-center gap-2 border-b px-3">
        <h2 className="min-w-0 flex-1 truncate text-sm font-medium">
          {shell?.title ?? gt`Thread`}
        </h2>
        <Button variant="ghost" size="icon-sm" aria-label={gt`Open thread`} onClick={openFull}>
          <Maximize2Icon />
        </Button>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <XIcon />
          <T>Close</T>
          <Kbd>ESC</Kbd>
        </Button>
      </header>
      {poppedOut ? (
        <PoppedOutThreadState threadRef={threadRef} />
      ) : shell === null ? (
        <p className="p-3 text-xs text-muted-foreground" role="status">
          {snapshotLoaded ? gt`This thread is no longer there.` : gt`Loading the thread…`}
        </p>
      ) : (
        <div data-side-chat-pane className="flex min-h-0 flex-1 flex-col">
          <BackgroundThreadContext value>
            <ComposerHandleContext value={null}>
              <ChatView
                environmentId={threadRef.environmentId}
                threadId={threadRef.threadId}
                routeKind="server"
                embedded={panel}
              />
            </ComposerHandleContext>
          </BackgroundThreadContext>
        </div>
      )}
    </section>
  );
}
