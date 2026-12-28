import { Autocomplete, Chip, FormLabelProps, TextField, useTheme } from "@mui/material";
import { UserGroup, UserGroupPublic } from "../../Model";
import EditIcon from "@mui/icons-material/Edit";

export function GroupSelector({
    disabled = false,
    limit = 50,
    currentUserGroups,
    selectedUserGroups,
    setSelectedUserGroups,
    selectedUserGroupsReadOnly,
    setSelectedUserGroupsReadOnly,
    readOnly = false,
    color,
}: {
    disabled?: boolean;
    limit?: number;
    currentUserGroups: UserGroup[];
    selectedUserGroups: UserGroupPublic[];
    setSelectedUserGroups: (v: UserGroupPublic[]) => void;
    selectedUserGroupsReadOnly: number[];
    setSelectedUserGroupsReadOnly: (v: number[]) => void;
    readOnly?: boolean;
    color?: FormLabelProps["color"];
}) {
    const theme = useTheme();
    return (
        <Autocomplete
            multiple
            disabled={disabled || readOnly}
            getOptionDisabled={() => selectedUserGroups.length >= limit}
            options={currentUserGroups}
            getOptionLabel={(userGroup) => userGroup.name}
            readOnly={readOnly}
            renderInput={(params) => {
                const startAdornment = params.slotProps?.input?.startAdornment;

                return (
                    <TextField
                        {...params}
                        slotProps={{
                            ...params.slotProps,
                            input: {
                                ...params.slotProps?.input,
                                startAdornment: startAdornment ? (
                                    <div
                                        style={{
                                            maxHeight: "200px",
                                            overflowY: "auto",
                                        }}
                                    >
                                        {startAdornment}
                                    </div>
                                ) : undefined,
                            },
                        }}
                        label="Groups"
                        sx={{
                            "& .MuiInputLabel-root.Mui-disabled": {
                                color: color ? theme.palette[color].main : "white",
                            },
                            "& .MuiInputBase-root.Mui-disabled": {
                                "& > fieldset": {
                                    borderColor: color ? theme.palette[color].main : "rgba(0, 0, 0, 0.23)",
                                    color: "white",
                                },
                            },
                        }}
                    />
                );
            }}
            renderValue={(tagValue, getTagProps) =>
                tagValue.map((option, index) => {
                    const { key, ...chipProps } = getTagProps({ index });
                    const groupReadOnly = selectedUserGroupsReadOnly.includes(option.pk);
                    return (
                        <Chip
                            key={key}
                            {...chipProps}
                            color="primary"
                            variant="outlined"
                            disabled={disabled}
                            title={groupReadOnly ? "Read-only" : "Can edit and manage access"}
                            label={option.name}
                            icon={groupReadOnly ? undefined : <EditIcon />}
                            onClick={
                                readOnly || disabled
                                    ? undefined
                                    : () =>
                                          setSelectedUserGroupsReadOnly(
                                              groupReadOnly
                                                  ? selectedUserGroupsReadOnly.filter((pk) => pk !== option.pk)
                                                  : [...selectedUserGroupsReadOnly, option.pk]
                                          )
                            }
                        />
                    );
                })
            }
            value={selectedUserGroups}
            isOptionEqualToValue={(option, value) => option.pk === value.pk}
            onChange={(_e, newVal) => {
                setSelectedUserGroups(newVal);
                setSelectedUserGroupsReadOnly(
                    newVal
                        .filter(
                            (group) =>
                                selectedUserGroupsReadOnly.includes(group.pk)
                                || !selectedUserGroups.some((selected) => selected.pk === group.pk)
                        )
                        .map((group) => group.pk)
                );
            }}
        />
    );
}
