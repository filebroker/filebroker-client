import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    FormControlLabel,
    IconButton,
    ListItemIcon,
    Menu,
    MenuItem,
    Paper,
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
    useMediaQuery,
} from "@mui/material";
import ShareIcon from "@mui/icons-material/Share";
import LinkIcon from "@mui/icons-material/Link";
import AddLinkIcon from "@mui/icons-material/AddLink";
import ListIcon from "@mui/icons-material/List";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EditCalendarIcon from "@mui/icons-material/EditCalendar";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { enqueueSnackbar } from "notistack";
import App, { ModalContent } from "../../App";
import { GetShareLinksResponse, ShareLink, ShareLinkDetailed } from "../../Model";
import http, { getSiteBaseUrl } from "../../http-common";
import { withoutShareToken } from "../../QueryState";
import { PaginatedTable, PaginatedTableHandle } from "../data/PaginatedTable";
import { ActionModal } from "./ActionModal";

type ShareTarget = { post_pk: number } | { post_collection_pk: number };

function shareUrl(link: ShareLink): string {
    const path = link.fk_post != null ? `post/${link.fk_post}` : `collection/${link.fk_post_collection}`;
    const url = new URL(path, getSiteBaseUrl());
    url.searchParams.set("share_token", link.token);
    return url.href;
}

async function copyUrl(url: string) {
    try {
        await navigator.clipboard.writeText(url);
        enqueueSnackbar({ message: "URL copied to clipboard", variant: "success" });
    } catch {
        enqueueSnackbar({ message: "Failed to copy URL to clipboard", variant: "error" });
    }
}

export function ShareMenu({ app, target }: { app: App; target: ShareTarget }) {
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const location = useLocation();
    const hasToken = new URLSearchParams(location.search).has("share_token");
    const buttonProps = {
        "aria-label": "Share",
        "aria-haspopup": "menu" as const,
        "aria-expanded": !!anchor,
        onClick: (event: React.MouseEvent<HTMLButtonElement>) => setAnchor(event.currentTarget),
    };
    const icon = <ShareIcon fontSize="inherit" />;
    const close = () => setAnchor(null);

    return (
        <>
            <Tooltip title="Share">
                {"post_pk" in target ? (
                    <Button {...buttonProps}>{icon}</Button>
                ) : (
                    <IconButton {...buttonProps}>{icon}</IconButton>
                )}
            </Tooltip>
            <Menu anchorEl={anchor} open={!!anchor} onClose={close}>
                <MenuItem
                    onClick={() => {
                        close();
                        const url = new URL(window.location.href);
                        url.search = withoutShareToken(url.search);
                        void copyUrl(url.href);
                    }}
                >
                    <ListItemIcon>
                        <LinkIcon />
                    </ListItemIcon>
                    Copy URL
                </MenuItem>
                {app.isLoggedIn() && (
                    <MenuItem
                        disabled={hasToken}
                        onClick={() => {
                            close();
                            app.openModal("Create share link", (modal) => (
                                <ShareLinkDialogue app={app} modal={modal} target={target} />
                            ));
                        }}
                    >
                        <ListItemIcon>
                            <AddLinkIcon />
                        </ListItemIcon>
                        Create share link
                    </MenuItem>
                )}
                {app.isLoggedIn() && (
                    <MenuItem
                        onClick={() => {
                            close();
                            app.openModal("Manage share links", <ManageShareLinksDialogue app={app} target={target} />);
                        }}
                    >
                        <ListItemIcon>
                            <ListIcon />
                        </ListItemIcon>
                        Manage share links
                    </MenuItem>
                )}
            </Menu>
        </>
    );
}

function CreatedShareLinkDialogue({ modal, link }: { modal: ModalContent; link: ShareLink }) {
    const url = shareUrl(link);
    return (
        <Stack className="modal-form" spacing={2} sx={{ width: 480, maxWidth: "100%" }}>
            <TextField
                label="Share URL"
                value={url}
                multiline
                slotProps={{ input: { readOnly: true } }}
                onFocus={(event) => event.target.select()}
            />
            <Typography variant="body2" color="text.secondary">
                {link.expiration_timestamp
                    ? `Expires ${new Date(link.expiration_timestamp).toLocaleString()}`
                    : "Never expires"}
            </Typography>
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Button onClick={() => modal.close()}>Close</Button>
                <Button color="secondary" startIcon={<ContentCopyIcon />} onClick={() => copyUrl(url)}>
                    Copy to clipboard
                </Button>
            </Stack>
        </Stack>
    );
}

function localDate(date: Date): string {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
}

function ShareLinkDialogue({
    app,
    modal,
    target,
    link,
}: {
    app: App;
    modal: ModalContent;
    target: ShareTarget;
    link?: ShareLink;
}) {
    const location = useLocation();
    const navigate = useNavigate();
    const [expiration, setExpiration] = useState(link?.expiration_timestamp ? "current" : "never");
    const [date, setDate] = useState("");
    const [saving, setSaving] = useState(false);
    const today = localDate(new Date());
    const invalidDate = expiration === "custom" && (!date || date < today);
    const unchanged = expiration === "current" || (expiration === "never" && link?.expiration_timestamp === null);

    async function save() {
        setSaving(true);
        try {
            const config = await app.getAuthorization(location, navigate);
            let expiration_timestamp: string | null = null;
            if (expiration === "custom") {
                // Include the whole selected day, even across daylight saving changes.
                const [year, month, day] = date.split("-").map(Number);
                expiration_timestamp = new Date(year, month - 1, day + 1).toISOString();
            } else if (expiration !== "never") {
                expiration_timestamp = new Date(Date.now() + Number(expiration) * 86_400_000).toISOString();
            }

            if (link) {
                await http.patch<ShareLink>(`/edit-share-link/${link.pk}`, { expiration_timestamp }, config);
                modal.close(true);
                enqueueSnackbar({ message: "Share link updated", variant: "success" });
            } else {
                const result = await http.post<ShareLinkDetailed>(
                    "/create-share-link",
                    { ...target, expiration_timestamp },
                    config
                );
                modal.close();
                app.openModal("Share link created", (success) => (
                    <CreatedShareLinkDialogue modal={success} link={result.data} />
                ));
            }
        } catch {
            enqueueSnackbar({
                message: link ? "Failed to update share link" : "Failed to create share link",
                variant: "error",
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <Stack className="modal-form" spacing={2} sx={{ width: 420, maxWidth: "100%" }}>
            <Paper className="fieldset-paper" elevation={2}>
                <Stack spacing={2}>
                    {!link && (
                        <Typography variant="body2">
                            {"post_pk" in target
                                ? "Anyone with this link can view this post without signing in."
                                : "Anyone with this link can view this collection and the posts in it that you can access, including posts added later."}
                        </Typography>
                    )}
                    <TextField
                        select
                        label="Expiration"
                        value={expiration}
                        onChange={(event) => setExpiration(event.target.value)}
                    >
                        {link?.expiration_timestamp && (
                            <MenuItem value="current">
                                Current ({new Date(link.expiration_timestamp).toLocaleString()})
                            </MenuItem>
                        )}
                        <MenuItem value="never">Never</MenuItem>
                        {[1, 7, 14, 30, 90].map((days) => (
                            <MenuItem key={days} value={String(days)}>
                                {days} {days === 1 ? "day" : "days"}
                            </MenuItem>
                        ))}
                        <MenuItem value="custom">Custom</MenuItem>
                    </TextField>
                    {expiration === "custom" && (
                        <TextField
                            type="date"
                            label="Valid through"
                            value={date}
                            onChange={(event) => setDate(event.target.value)}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: today } }}
                            error={!!date && invalidDate}
                            helperText={
                                date && invalidDate
                                    ? "Select today or a later date"
                                    : "Expires at the end of this day in your local time."
                            }
                        />
                    )}
                </Stack>
            </Paper>
            <Stack direction="row" sx={{ justifyContent: "space-between" }}>
                <Button disabled={saving} onClick={() => modal.close()}>
                    Cancel
                </Button>
                <Button color="secondary" disabled={saving || invalidDate || unchanged} onClick={save}>
                    {link ? "Save" : "Create share link"}
                </Button>
            </Stack>
        </Stack>
    );
}

function status(link: ShareLinkDetailed) {
    if (link.revoked) return "Revoked";
    return link.active ? "Active" : "Expired";
}

function ManageShareLinksDialogue({ app, target }: { app: App; target: ShareTarget }) {
    const location = useLocation();
    const navigate = useNavigate();
    const table = useRef<PaginatedTableHandle>(null);
    const [activeOnly, setActiveOnly] = useState(true);
    const compact = useMediaQuery("(max-width: 700px)");
    const creator = (link: ShareLinkDetailed) => link.create_user.display_name || link.create_user.user_name;
    const created = (link: ShareLinkDetailed) => new Date(link.creation_timestamp).toLocaleString();
    const expires = (link: ShareLinkDetailed) =>
        link.expiration_timestamp ? new Date(link.expiration_timestamp).toLocaleString() : "Never";
    const inactive = (link: ShareLinkDetailed) => !link.active;

    function revoke(link: ShareLinkDetailed) {
        app.openModal("Revoke share link", (modal) => (
            <ActionModal
                modalContent={modal}
                text={`Revoke the share link created by ${creator(link)} on ${created(link)}? This cannot be undone.`}
                actions={[
                    {
                        name: "Revoke",
                        fn: async () => {
                            const loading = app.openLoadingModal();
                            try {
                                const config = await app.getAuthorization(location, navigate);
                                await http.post<ShareLink>(`/revoke-share-link/${link.pk}`, null, config);
                                enqueueSnackbar({ message: "Share link revoked", variant: "success" });
                                table.current?.reload();
                            } catch {
                                enqueueSnackbar({ message: "Failed to revoke share link", variant: "error" });
                            } finally {
                                loading.close();
                            }
                        },
                    },
                ]}
            />
        ));
    }

    return (
        <Box
            sx={{
                width: 760,
                maxWidth: "100%",
                minWidth: 0,
                "& > .MuiPaper-root": { width: "100%", maxWidth: "100%" },
            }}
        >
            <FormControlLabel
                label="Active only"
                sx={{ alignSelf: "flex-start" }}
                control={<Switch checked={activeOnly} onChange={(event) => setActiveOnly(event.target.checked)} />}
            />
            <PaginatedTable<ShareLinkDetailed>
                key={String(activeOnly)}
                ref={table}
                columns={
                    compact
                        ? [
                              {
                                  id: "creation_timestamp",
                                  name: "Share link",
                                  allowSorting: true,
                                  renderCellValue: (link) => (
                                      <Stack spacing={0.5} sx={{ overflowWrap: "anywhere" }}>
                                          <strong>{creator(link)}</strong>
                                          <span>Created {created(link)}</span>
                                          <span>Expires {expires(link)}</span>
                                          <span>{status(link)}</span>
                                      </Stack>
                                  ),
                              },
                          ]
                        : [
                              { id: "create_user", name: "Created by", allowSorting: true, renderCellValue: creator },
                              {
                                  id: "creation_timestamp",
                                  name: "Created",
                                  allowSorting: true,
                                  renderCellValue: created,
                              },
                              {
                                  id: "expiration_timestamp",
                                  name: "Expires",
                                  allowSorting: true,
                                  renderCellValue: expires,
                              },
                              { id: "status", name: "Status", renderCellValue: status },
                          ]
                }
                loadDataFn={async (page, limit, orderBy, direction) => {
                    const config = await app.getAuthorization(location, navigate);
                    const ordering = orderBy ? (direction === "desc" ? "-" : "") + orderBy : undefined;
                    const { data } = await http.get<GetShareLinksResponse>("/get-share-links", {
                        ...config,
                        params: { ...target, page, limit, active_only: activeOnly, ordering },
                    });
                    if (page > 0 && page * limit >= data.total_count && table.current?.getPage() === page) {
                        table.current.setPage(Math.max(0, Math.ceil(data.total_count / limit) - 1));
                    }
                    return { data: data.share_links, totalCount: data.total_count };
                }}
                rowActions={[
                    {
                        label: "Copy share link",
                        icon: <ContentCopyIcon />,
                        disableForRow: inactive,
                        exec: (link) => copyUrl(shareUrl(link)),
                    },
                    {
                        label: "Edit expiration",
                        icon: <EditCalendarIcon />,
                        disableForRow: inactive,
                        exec: (link) =>
                            app.openModal(
                                "Edit expiration",
                                (modal) => <ShareLinkDialogue app={app} target={target} link={link} modal={modal} />,
                                (saved) => {
                                    if (saved) table.current?.reload();
                                }
                            ),
                    },
                    {
                        label: "Revoke share link",
                        icon: <LinkOffIcon />,
                        color: "error",
                        disableForRow: inactive,
                        exec: revoke,
                    },
                ]}
            />
        </Box>
    );
}
