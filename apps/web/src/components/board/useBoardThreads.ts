import { useAtomValue } from "@effect/atom-react";
import { filterVisibleThreadListThreads } from "@t3tools/client-runtime/state/thread-list";

import { providerInstanceEntriesFor } from "../../providerInstances";
import { useProjects, useServerConfigs, useVisibleThreadShells } from "../../state/entities";
import { useEnvironmentProviders } from "../../state/environments";
import { environmentThreadShells } from "../../state/threads";
import {
  boardThreadKey,
  nativeThreadStatus,
  resolveBoardStatus,
  threadMatchesBoardQuery,
  type BoardThreadItem,
} from "./boardStatus.logic";
import type { BoardViewState } from "./boardStatusStore";

export function useBoardThreads(
  state: BoardViewState,
  query: string,
): ReadonlyArray<BoardThreadItem> {
  const shells = useVisibleThreadShells();
  const projects = useProjects();
  const providersByEnvironment = useEnvironmentProviders();
  const serverConfigs = useServerConfigs();
  const delegatedUnderParent = useAtomValue(environmentThreadShells.delegatedUnderParentAtom);

  const visible = filterVisibleThreadListThreads(shells, { delegatedUnderParent });
  const projectByKey = new Map(
    projects.map((project) => [`${project.environmentId}:${project.id}`, project] as const),
  );
  const items: BoardThreadItem[] = [];
  for (const thread of visible) {
    const project = projectByKey.get(`${thread.environmentId}:${thread.projectId}`);
    const projectTitle = project?.title ?? thread.projectId;
    const providers = providersByEnvironment.get(thread.environmentId) ?? [];
    const settings = serverConfigs.get(thread.environmentId)?.settings;
    const entries =
      settings === undefined
        ? []
        : providerInstanceEntriesFor(providers, settings, thread.projectId);
    const instanceId = thread.runtime?.providerInstanceId ?? thread.modelSelection.instanceId;
    const providerLabel =
      entries.find((entry) => entry.instanceId === instanceId)?.displayName ?? instanceId;
    if (!threadMatchesBoardQuery(thread.title, projectTitle, providerLabel, query)) continue;
    const nativeStatus = nativeThreadStatus(thread);
    const key = boardThreadKey(thread.environmentId, thread.id);
    items.push({
      key,
      environmentId: thread.environmentId,
      threadId: thread.id,
      projectKey: `${thread.environmentId}:${thread.projectId}`,
      projectTitle,
      title: thread.title,
      providerLabel,
      updatedAt: thread.updatedAt,
      nativeStatus,
      status: resolveBoardStatus(nativeStatus, state.overrides[key]),
    });
  }
  return items.toSorted((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}
