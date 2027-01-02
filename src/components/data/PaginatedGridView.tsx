import {
    Button,
    Checkbox,
    IconButton,
    ImageList,
    ImageListItem,
    ImageListItemBar,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Pagination,
    PaginationItem,
    Paper,
    useMediaQuery,
} from "@mui/material";
import urlJoin from "url-join";
import { getApiUrl, getPublicBasePath } from "../../http-common";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare, faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { Link, NavLink, parsePath, useLocation } from "react-router-dom";
import { User } from "../../App";
import "./PaginatedGridView.css";
import { ReactNode, useState } from "react";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeSvgIcon } from "../layout/FontAwesomeSvgIcon";
import { faMusic, faImage, faVideo } from "@fortawesome/free-solid-svg-icons";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import SelectAllIcon from "@mui/icons-material/SelectAll";
import DeselectIcon from "@mui/icons-material/Deselect";
import { S3Object, S3ObjectMetadata, UserPublic } from "../../Model";
import { getFileType } from "../media/fileType";
import { formatDurationString } from "../../Util";

export interface PaginatedGridViewItem {
    pk: number;
    create_user: User | UserPublic;
    title?: string | null | undefined;
    thumbnail_url?: string | null | undefined;
    thumbnail_object_key?: string | null | undefined;
    s3_object?: S3Object | null | undefined;
    s3_object_metadata?: S3ObjectMetadata | null | undefined;
}

export interface TransformedPaginatedGridViewItem extends PaginatedGridViewItem {
    source: any;
}

export interface PaginatedGridViewItemFunction<T> {
    items: T[];
    extraction_fn: (item: T) => TransformedPaginatedGridViewItem;
}

export interface GridItemAction {
    name: string;
    icon: IconDefinition;
    color?: string;
    enableForItem?: (item: TransformedPaginatedGridViewItem) => boolean;
    enableForItemAsync?: (item: TransformedPaginatedGridViewItem) => Promise<boolean>;
    fn: (items: TransformedPaginatedGridViewItem[], cb?: (result: any) => void) => void;
    disallowMultiSelect?: boolean;
    allowExecuteForAll?: boolean;
    disabled?: boolean;
}

export function getMediaTypeIconForItem(item: PaginatedGridViewItem): IconDefinition | undefined {
    const mimeType = item.s3_object?.mime_type;
    if (mimeType) {
        if (mimeType.startsWith("image/")) {
            return faImage;
        } else if (mimeType.startsWith("video/")) {
            return faVideo;
        } else if (mimeType.startsWith("audio/")) {
            return faMusic;
        }
    }

    return undefined;
}

export function getMediaDurationDisplayForItem(item: PaginatedGridViewItem): string | undefined {
    const durationString = item.s3_object_metadata?.duration;
    if (durationString) {
        // only display duration for video and audio items
        const mimeType = item.s3_object?.mime_type;
        if (mimeType?.startsWith("video/") || mimeType?.startsWith("audio/")) {
            return formatDurationString(durationString);
        }
    }
}

function GridThumbnail({
    item,
    mediaTypeIcon,
    duration,
}: {
    item: PaginatedGridViewItem;
    mediaTypeIcon?: IconDefinition;
    duration?: string;
}) {
    const thumbnailUrl =
        item.thumbnail_url
        || (item.thumbnail_object_key && urlJoin(getApiUrl(), "get-object", item.thumbnail_object_key));
    const fallback = !thumbnailUrl && item.s3_object ? getFileType(item.s3_object, item.s3_object_metadata) : null;

    return (
        <>
            {fallback ? (
                <span className="thumbnail_file_icon" role="img" aria-label={fallback.format}>
                    <FontAwesomeIcon icon={mediaTypeIcon ?? fallback.icon} />
                </span>
            ) : (
                <LazyLoadImage
                    alt={`Thumbnail for item ${item.pk}`}
                    src={thumbnailUrl || urlJoin(getPublicBasePath(), "logo512.png")}
                    effect="blur"
                    placeholderSrc={urlJoin(getPublicBasePath(), "logo192.png")}
                    className="thumb-img"
                />
            )}
            {!fallback && mediaTypeIcon && (
                <span className="thumbnail_media_icon">
                    <FontAwesomeSvgIcon fontSize="inherit" icon={mediaTypeIcon} />
                </span>
            )}
            {duration && <span className="thumbnail_duration_badge">{duration}</span>}
        </>
    );
}

function EmptyGrid({ page, search }: { page: number; search: string }) {
    const firstPage = new URLSearchParams(search);
    firstPage.delete("page");

    return (
        <li className="grid-empty">
            <SearchOffIcon aria-hidden="true" />
            <strong role="status">{page > 0 ? "No results on this page" : "No results found"}</strong>
            {page > 0 ? (
                <Button component={Link} to={{ search: firstPage.toString() }} color="secondary">
                    Go to first page
                </Button>
            ) : (
                <span>Try a different search or adjust your filters.</span>
            )}
        </li>
    );
}

export function PaginatedGridView({
    itemsProperty,
    resultsLoaded,
    onItemClickPath,
    stripQueryParamsOnItemClick,
    pagePath,
    fullCount,
    pageCount,
    headerControls,
    gridItemActions = undefined,
    getMediaTypeIcon = undefined,
    getMediaDurationDisplay = undefined,
    isDesktop = true,
}: {
    resultsLoaded: boolean;
    itemsProperty: PaginatedGridViewItem[] | PaginatedGridViewItemFunction<any>;
    onItemClickPath: (item: PaginatedGridViewItem) => string;
    stripQueryParamsOnItemClick?: boolean;
    pagePath: string;
    fullCount: number | null;
    pageCount: number | null;
    gridItemActions?: GridItemAction[] | undefined;
    getMediaTypeIcon?: ((item: TransformedPaginatedGridViewItem) => IconDefinition | undefined) | undefined;
    getMediaDurationDisplay?: ((item: TransformedPaginatedGridViewItem) => string | undefined) | undefined;
    isDesktop?: boolean;
    headerControls?: ReactNode;
}) {
    const location = useLocation();
    const search = location.search;

    const useLargeControls = useMediaQuery("(min-width: 400px)");

    let items: TransformedPaginatedGridViewItem[];
    if (Array.isArray(itemsProperty)) {
        items = itemsProperty.map((item) => {
            return {
                pk: item.pk,
                create_user: item.create_user,
                title: item.title,
                thumbnail_url: item.thumbnail_url,
                thumbnail_object_key: item.thumbnail_object_key,
                source: item,
                s3_object: item.s3_object,
                s3_object_metadata: item.s3_object_metadata,
            };
        });
    } else if (itemsProperty && itemsProperty.hasOwnProperty("items")) {
        items = itemsProperty.items.map((item) => itemsProperty.extraction_fn(item));
    } else {
        items = [];
    }

    let searchParams = new URLSearchParams(search);
    let pageParam: number = +(searchParams.get("page") ?? 0);

    const [gridItemActionMenuAnchor, setGridItemActionMenuAnchor] = useState<HTMLElement | null>(null);
    const [itemMenuOpenPk, setItemMenuOpenPk] = useState<number | null>(null);
    const gridItemActionMenuOpen = Boolean(gridItemActionMenuAnchor);
    const [enabledGridActionsAsync, setEnabledGridActionsAsync] = useState<{
        [key: number]: string[];
    }>({});
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedItems, setSelectedItems] = useState<TransformedPaginatedGridViewItem[]>([]);

    return (
        <div id="image-wall">
            <div id="image-wall-container">
                {headerControls && <div className="image-wall-header-controls">{headerControls}</div>}
                <ImageList
                    gap={25}
                    sx={{
                        width: "100%",
                        height: "100%",
                        paddingTop: headerControls ? "12px" : "25px",
                        paddingBottom: "25px",
                        gridTemplateColumns: "repeat(auto-fill, minmax(min(360px, 100%), 1fr))!important",
                    }}
                >
                    {resultsLoaded && items.length === 0 && <EmptyGrid page={pageParam} search={search} />}
                    {items.map((item) => {
                        return (
                            <ImageListItem key={item.pk} data-grid-item-pk={item.pk}>
                                <Button
                                    component={Link}
                                    to={{
                                        pathname: onItemClickPath(item),
                                        search: stripQueryParamsOnItemClick ? undefined : search,
                                    }}
                                    state={{
                                        gridOrigin: {
                                            pathname: location.pathname,
                                            search: location.search,
                                        },
                                    }}
                                    className="paginated_grid_view_item_button"
                                    key={"link_" + item.pk}
                                    sx={{ height: "100%" }}
                                    onClick={(e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
                                        if (selectionMode) {
                                            e.preventDefault();
                                            setSelectedItems((selectedItems) => {
                                                if (selectedItems.findIndex((other) => other.pk === item.pk) >= 0) {
                                                    return selectedItems.filter((other) => other.pk !== item.pk);
                                                } else {
                                                    return [...selectedItems, item];
                                                }
                                            });
                                        }
                                    }}
                                >
                                    <div key={"flex_" + item.pk} className="paginated_grid_view_item_wrapper_flexbox">
                                        <div key={"thumbnail_wrapper_" + item.pk} className="thumbnail_wrapper">
                                            <div key={"thumbnail_wrapper_img_" + item.pk} className="thumbnail_image">
                                                <GridThumbnail
                                                    item={item}
                                                    mediaTypeIcon={getMediaTypeIcon?.(item)}
                                                    duration={getMediaDurationDisplay?.(item)}
                                                />
                                            </div>
                                        </div>
                                        <div key={"footer_" + item.pk} className="paginated_grid_view_item_footer">
                                            <ImageListItemBar
                                                title={item.title}
                                                subtitle={item.create_user.display_name ?? item.create_user.user_name}
                                                position="below"
                                                sx={{
                                                    textAlign: "left",
                                                    alignItems: "flex-start",
                                                }}
                                            />
                                        </div>
                                    </div>
                                </Button>
                                <div
                                    key={"footer_action_btn_" + item.pk}
                                    className="paginated_grid_view_item_footer_button"
                                >
                                    {selectionMode ? (
                                        <Checkbox
                                            checked={selectedItems.findIndex((other) => other.pk === item.pk) >= 0}
                                            onChange={(event) => {
                                                if (event.target.checked) {
                                                    setSelectedItems((selectedItems) => [...selectedItems, item]);
                                                } else {
                                                    setSelectedItems((selectedItems) =>
                                                        selectedItems.filter((other) => other.pk !== item.pk)
                                                    );
                                                }
                                            }}
                                            slotProps={{
                                                input: {
                                                    "aria-label": "controlled",
                                                },
                                            }}
                                        />
                                    ) : (
                                        <IconButton
                                            color="primary"
                                            size="medium"
                                            disabled={!gridItemActions || gridItemActions.length === 0}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setGridItemActionMenuAnchor(e.currentTarget);
                                                setItemMenuOpenPk(item.pk);
                                                gridItemActions?.forEach((action) =>
                                                    action.enableForItemAsync?.(item).then((enable) => {
                                                        if (enable) {
                                                            setEnabledGridActionsAsync((enabledGridActions) => {
                                                                const newVal = {
                                                                    [item.pk]: [
                                                                        ...(enabledGridActions[item.pk] ?? []),
                                                                        action.name,
                                                                    ],
                                                                };
                                                                return {
                                                                    ...enabledGridActions,
                                                                    ...newVal,
                                                                };
                                                            });
                                                        }
                                                    })
                                                );
                                            }}
                                        >
                                            <FontAwesomeSvgIcon icon={faEllipsisVertical} />
                                        </IconButton>
                                    )}
                                </div>
                                <Menu
                                    id={"grid_item_menu_" + item.pk}
                                    key={"grid_item_menu_" + item.pk}
                                    open={gridItemActionMenuOpen && itemMenuOpenPk === item.pk}
                                    anchorEl={gridItemActionMenuAnchor}
                                    onClose={() => {
                                        setGridItemActionMenuAnchor(null);
                                        setItemMenuOpenPk(null);
                                        setEnabledGridActionsAsync({});
                                    }}
                                >
                                    {gridItemActions?.map((action) => (
                                        <MenuItem
                                            id={"grid_item_menu_" + item.pk + "_action_" + action.name}
                                            key={"grid_item_menu_" + item.pk + "_action_" + action.name}
                                            color={action.color ?? "white"}
                                            sx={{
                                                color: action.color ?? "white",
                                            }}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setGridItemActionMenuAnchor(null);
                                                setItemMenuOpenPk(null);
                                                action.fn([item]);
                                            }}
                                            disabled={
                                                action.disabled
                                                || (action.enableForItem && !action.enableForItem(item))
                                                || (action.enableForItemAsync
                                                    && !enabledGridActionsAsync[item.pk]?.includes(action.name))
                                            }
                                        >
                                            <ListItemIcon
                                                color={action.color ?? "white"}
                                                sx={{
                                                    color: action.color ?? "white",
                                                }}
                                            >
                                                <FontAwesomeIcon icon={action.icon} />
                                            </ListItemIcon>
                                            <ListItemText
                                                color={action.color ?? "white"}
                                                sx={{
                                                    color: action.color ?? "white",
                                                }}
                                                slotProps={{
                                                    primary: {
                                                        style: {
                                                            color: action.color ?? "white",
                                                        },
                                                    },
                                                }}
                                            >
                                                {action.name}
                                            </ListItemText>
                                        </MenuItem>
                                    ))}
                                </Menu>
                            </ImageListItem>
                        );
                    })}
                </ImageList>
            </div>
            <div
                id="page-button-container"
                style={{
                    gridTemplateColumns: isDesktop ? "1fr 2fr 1fr" : "4fr 2fr",
                    paddingRight: isDesktop ? "25px" : "10px",
                    paddingLeft: isDesktop ? "25px" : "10px",
                }}
            >
                {isDesktop && <div id="page-full-count">{fullCount !== null && <span>{fullCount} results</span>}</div>}
                <div id="page-grid-pagination-container" style={{ justifySelf: isDesktop ? "center" : "flex-start" }}>
                    <Pagination
                        page={pageParam + 1}
                        count={pageCount ?? 999}
                        showFirstButton
                        showLastButton={pageCount !== null}
                        hideNextButton={!isDesktop}
                        hidePrevButton={!isDesktop}
                        siblingCount={isDesktop ? 3 : 1}
                        boundaryCount={pageCount !== null && isDesktop ? 1 : 0}
                        color="primary"
                        size={useLargeControls ? (isDesktop ? "large" : "medium") : "small"}
                        renderItem={(item) => {
                            const page = item.page ?? 1;
                            const searchParams = new URLSearchParams(search);

                            searchParams.set("page", (page - 1).toString());

                            const targetLocation = {
                                pathname: pagePath,
                                search: searchParams.toString(),
                            };

                            return <PaginationItem component={NavLink} to={targetLocation} {...item} />;
                        }}
                    />
                </div>
                <div id="selection-action-tool-row">
                    {selectionMode && isDesktop && (
                        <span className="selected-amount-label">{`${selectedItems.length} selected`}</span>
                    )}
                    {selectionMode ? (
                        <IconButton
                            color="primary"
                            size="medium"
                            onClick={() => {
                                setSelectionMode(false);
                                setSelectedItems([]);
                            }}
                        >
                            <DeselectIcon />
                        </IconButton>
                    ) : (
                        <IconButton color="primary" size="medium" onClick={() => setSelectionMode(true)}>
                            <SelectAllIcon />
                        </IconButton>
                    )}
                    {gridItemActions
                        ?.filter((action) => !action.disallowMultiSelect)
                        .map((action) => (
                            <IconButton
                                key={"selection_action_" + action.name}
                                color="primary"
                                size="medium"
                                disabled={action.disabled || !(action.allowExecuteForAll || selectedItems.length > 0)}
                                onClick={() =>
                                    action.fn(selectedItems, (result) => {
                                        if (result) {
                                            setSelectionMode(false);
                                            setSelectedItems([]);
                                        }
                                    })
                                }
                            >
                                <FontAwesomeSvgIcon icon={action.icon} />
                            </IconButton>
                        ))}
                </div>
            </div>
        </div>
    );
}

export function PreviewGrid({
    items,
    title,
    searchLink,
    onItemClickPath,
    stripQueryParamsOnItemClick = false,
    getMediaTypeIcon = undefined,
    getMediaDurationDisplay = undefined,
}: {
    items: PaginatedGridViewItem[];
    title: string;
    searchLink: string;
    onItemClickPath: (item: PaginatedGridViewItem) => string;
    stripQueryParamsOnItemClick?: boolean;
    getMediaTypeIcon?: ((item: PaginatedGridViewItem) => IconDefinition | undefined) | undefined;
    getMediaDurationDisplay?: ((item: PaginatedGridViewItem) => string | undefined) | undefined;
}) {
    const { search } = parsePath(searchLink);
    return (
        <Paper elevation={2} className="post-preview-container">
            <h3 className="preview-title">
                <Link className="undecorated-link" to={searchLink}>
                    {title} <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                </Link>
            </h3>
            <ImageList
                cols={5}
                sx={{
                    width: "100%",
                    height: "100%",
                    paddingTop: "25px",
                    paddingBottom: "25px",
                    gridTemplateColumns: "repeat(5, 1fr)",
                    gridAutoFlow: "column",
                }}
            >
                {items.map((item) => {
                    return (
                        <ImageListItem key={item.pk}>
                            <Button
                                component={Link}
                                to={{
                                    pathname: onItemClickPath(item),
                                    search: stripQueryParamsOnItemClick ? undefined : search,
                                }}
                                className="paginated_grid_view_item_button"
                                key={"link_" + item.pk}
                                sx={{ height: "100%" }}
                            >
                                <div key={"flex_" + item.pk} className="paginated_grid_view_item_wrapper_flexbox">
                                    <div key={"thumbnail_wrapper_" + item.pk} className="preview_thumbnail_wrapper">
                                        <div
                                            key={"thumbnail_wrapper_img_" + item.pk}
                                            className="preview_thumbnail_image"
                                        >
                                            <GridThumbnail
                                                item={item}
                                                mediaTypeIcon={getMediaTypeIcon?.(item)}
                                                duration={getMediaDurationDisplay?.(item)}
                                            />
                                        </div>
                                    </div>
                                    <div key={"footer_" + item.pk} className="paginated_grid_view_item_footer">
                                        <ImageListItemBar
                                            title={item.title}
                                            subtitle={item.create_user.display_name ?? item.create_user.user_name}
                                            position="below"
                                        />
                                    </div>
                                </div>
                            </Button>
                        </ImageListItem>
                    );
                })}
            </ImageList>
        </Paper>
    );
}
