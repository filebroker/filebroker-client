import GroupIcon from "@mui/icons-material/Group";
import LinkIcon from "@mui/icons-material/Link";
import StorageIcon from "@mui/icons-material/Storage";
import { Chip, Tooltip, type ChipProps } from "@mui/material";
import type { NamedConstriction } from "../../QueryState";

const contextIcons = [
    { prefix: "Group: ", Icon: GroupIcon },
    { prefix: "Broker: ", Icon: StorageIcon },
];

interface ContextConstrictionChipProps extends Pick<ChipProps, "size" | "onDelete" | "sx"> {
    context: NamedConstriction;
}

export function ContextConstrictionChip({ context, ...props }: ContextConstrictionChipProps) {
    const { name, condition } = context;
    const type = contextIcons.find(({ prefix }) => name.startsWith(prefix) && name.length > prefix.length);
    const Icon = type?.Icon ?? LinkIcon;
    const label = type ? name.slice(type.prefix.length) : name;

    return (
        <Tooltip title={`${name}: ${condition}`}>
            <Chip
                {...props}
                icon={<Icon />}
                label={label}
                aria-label={name}
                color="secondary"
                variant="outlined"
                tabIndex={0}
            />
        </Tooltip>
    );
}
