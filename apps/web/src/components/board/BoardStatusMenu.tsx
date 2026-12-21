import { useMessages } from "gt-react";
import type { ReactElement } from "react";

import { Menu, MenuItem, MenuPopup, MenuTrigger } from "../ui/menu";
import { BOARD_STATUS_LABEL } from "./boardCopy";
import { BOARD_STATUSES, type BoardStatus } from "./boardStatus.logic";

export function BoardStatusMenu({
  status,
  trigger,
  onSelect,
}: {
  readonly status: BoardStatus;
  readonly trigger: ReactElement;
  readonly onSelect: (status: BoardStatus) => void;
}) {
  const m = useMessages();
  return (
    <Menu>
      <MenuTrigger render={trigger} />
      <MenuPopup align="end">
        {BOARD_STATUSES.map((entry) => (
          <MenuItem key={entry} disabled={entry === status} onClick={() => onSelect(entry)}>
            {m(BOARD_STATUS_LABEL[entry])}
          </MenuItem>
        ))}
      </MenuPopup>
    </Menu>
  );
}
