import { User } from "./App";
import { ReactElement } from "react";
import { Album, Face, LocalMovies, Palette, Save, SportsEsports, TheaterComedy } from "@mui/icons-material";

export class UserPublic {
    pk: number;
    user_name: string;
    creation_timestamp: string;
    display_name: string | null;
    avatar_object_key: string | null;

    constructor(
        pk: number,
        user_name: string,
        creation_timestamp: string,
        display_name: string | null,
        avatar_object_key: string | null
    ) {
        this.pk = pk;
        this.user_name = user_name;
        this.creation_timestamp = creation_timestamp;
        this.display_name = display_name;
        this.avatar_object_key = avatar_object_key;
    }
}

export interface ShareLink {
    pk: number;
    token: string;
    fk_post: number | null;
    fk_post_collection: number | null;
    fk_create_user: number;
    creation_timestamp: string;
    expiration_timestamp: string | null;
    revoked: boolean;
}

export interface ShareLinkDetailed extends ShareLink {
    create_user: UserPublic;
    active: boolean;
}

export interface GetShareLinksResponse {
    total_count: number;
    share_links: ShareLinkDetailed[];
}

export class Post {
    pk: number;
    data_url: string | null;
    source_url: string | null;
    title: string | null;
    creation_timestamp: string;
    fk_create_user: number;
    score: number;
    s3_object: string | null;
    thumbnail_url: string | null;
    is_public: boolean;
    public_edit: boolean;
    description: string | null;

    constructor(
        pk: number,
        data_url: string | null,
        source_url: string | null,
        title: string | null,
        creation_timestamp: string,
        fk_create_user: number,
        score: number,
        s3_object: string | null,
        thumbnail_url: string | null,
        is_public: boolean,
        public_edit: boolean,
        description: string | null
    ) {
        this.pk = pk;
        this.data_url = data_url;
        this.source_url = source_url;
        this.title = title;
        this.creation_timestamp = creation_timestamp;
        this.fk_create_user = fk_create_user;
        this.score = score;
        this.s3_object = s3_object;
        this.thumbnail_url = thumbnail_url;
        this.is_public = is_public;
        this.public_edit = public_edit;
        this.description = description;
    }
}

export type CollectionSummary = Pick<PostCollection, "pk" | "title">;

export class PostDetailed {
    post_collection_item?: { post_collection: CollectionSummary };
    pk: number;
    data_url: string | null;
    source_url: string | null;
    title: string | null;
    creation_timestamp: string;
    edit_timestamp: string;
    create_user: UserPublic;
    edit_user: UserPublic;
    score: number;
    s3_object: S3Object;
    s3_object_metadata: S3ObjectMetadata;
    thumbnail_url: string | null;
    s3_object_presigned_url: string | null;
    prev_post: PostWindowObject | null;
    next_post: PostWindowObject | null;
    is_public: boolean;
    public_edit: boolean;
    description: string | null;
    is_editable: boolean;
    can_manage_access: boolean;
    is_deletable: boolean;
    tags: TagUsage[];
    group_access: PostGroupAccessDetailed[];

    constructor(
        pk: number,
        data_url: string | null,
        source_url: string | null,
        title: string | null,
        creation_timestamp: string,
        edit_timestamp: string,
        create_user: UserPublic,
        edit_user: UserPublic,
        score: number,
        s3_object: S3Object,
        s3_object_metadata: S3ObjectMetadata,
        thumbnail_url: string | null,
        s3_object_presigned_url: string | null,
        prev_post: PostWindowObject | null,
        next_post: PostWindowObject | null,
        is_public: boolean,
        public_edit: boolean,
        description: string | null,
        is_editable: boolean,
        can_manage_access: boolean,
        is_deletable: boolean,
        tags: TagUsage[],
        group_access: PostGroupAccessDetailed[]
    ) {
        this.pk = pk;
        this.data_url = data_url;
        this.source_url = source_url;
        this.title = title;
        this.creation_timestamp = creation_timestamp;
        this.edit_timestamp = edit_timestamp;
        this.create_user = create_user;
        this.edit_user = edit_user;
        this.score = score;
        this.s3_object = s3_object;
        this.s3_object_metadata = s3_object_metadata;
        this.thumbnail_url = thumbnail_url;
        this.s3_object_presigned_url = s3_object_presigned_url;
        this.prev_post = prev_post;
        this.next_post = next_post;
        this.is_public = is_public;
        this.public_edit = public_edit;
        this.description = description;
        this.is_editable = is_editable;
        this.can_manage_access = can_manage_access;
        this.is_deletable = is_deletable;
        this.tags = tags;
        this.group_access = group_access;
    }
}

export class PostWindowObject {
    pk: number;
    page: number;

    constructor(pk: number, page: number) {
        this.pk = pk;
        this.page = page;
    }
}

export class PostCollection {
    pk: number;
    title: string;
    fk_create_user: number;
    creation_timestamp: string;
    is_public: boolean;
    public_edit: boolean;
    poster_object_key: string | null;
    description: string | null;

    constructor(
        pk: number,
        title: string,
        fk_create_user: number,
        creation_timestamp: string,
        is_public: boolean,
        public_edit: boolean,
        poster_object_key: string | null,
        description: string | null
    ) {
        this.pk = pk;
        this.title = title;
        this.fk_create_user = fk_create_user;
        this.creation_timestamp = creation_timestamp;
        this.is_public = is_public;
        this.public_edit = public_edit;
        this.poster_object_key = poster_object_key;
        this.description = description;
    }
}

export class PostCollectionDetailed {
    pk: number;
    title: string;
    create_user: UserPublic;
    edit_user: UserPublic;
    creation_timestamp: string;
    edit_timestamp: string;
    is_public: boolean;
    public_edit: boolean;
    poster_object: S3Object | null;
    poster_object_key: string | null;
    description: string | null;
    is_editable: boolean;
    can_manage_access: boolean;
    is_deletable: boolean;
    tags: TagUsage[];
    group_access: PostCollectionGroupAccessDetailed[];

    constructor(
        pk: number,
        title: string,
        create_user: User,
        edit_user: User,
        creation_timestamp: string,
        edit_timestamp: string,
        is_public: boolean,
        public_edit: boolean,
        poster_object: S3Object | null,
        poster_object_key: string | null,
        description: string | null,
        is_editable: boolean,
        can_manage_access: boolean,
        is_deletable: boolean,
        tags: TagUsage[],
        group_access: PostCollectionGroupAccessDetailed[]
    ) {
        this.pk = pk;
        this.title = title;
        this.create_user = create_user;
        this.edit_user = edit_user;
        this.creation_timestamp = creation_timestamp;
        this.edit_timestamp = edit_timestamp;
        this.is_public = is_public;
        this.public_edit = public_edit;
        this.poster_object = poster_object;
        this.poster_object_key = poster_object_key;
        this.description = description;
        this.is_editable = is_editable;
        this.can_manage_access = can_manage_access;
        this.is_deletable = is_deletable;
        this.tags = tags;
        this.group_access = group_access;
    }
}

export type ObjectType =
    | "original"
    | "thumbnail"
    | "hls_playlist"
    | "hls_segment"
    | "avatar"
    | "preview_index"
    | "preview_sprite";

export class S3Object {
    object_key: string;
    sha256_hash: string | null;
    size_bytes: number;
    mime_type: string;
    fk_broker: number;
    fk_uploader: number;
    thumbnail_object_key: string | null;
    creation_timestamp: string;
    filename: string | null;
    hls_master_playlist: string | null;
    hls_disabled: boolean;
    hls_locked_at: string | null;
    thumbnail_locked_at: string | null;
    hls_fail_count: number | null;
    thumbnail_fail_count: number | null;
    thumbnail_disabled: boolean;
    metadata_locked_at: string | null;
    metadata_fail_count: number | null;
    object_type: ObjectType;
    preview_object_key: string | null;

    constructor(
        object_key: string,
        sha256_hash: string | null,
        size_bytes: number,
        mime_type: string,
        fk_broker: number,
        fk_uploader: number,
        thumbnail_object_key: string | null,
        creation_timestamp: string,
        filename: string | null,
        hls_master_playlist: string | null,
        hls_disabled: boolean,
        hls_locked_at: string | null,
        thumbnail_locked_at: string | null,
        hls_fail_count: number | null,
        thumbnail_fail_count: number | null,
        thumbnail_disabled: boolean,
        metadata_locked_at: string | null,
        metadata_fail_count: number | null,
        object_type: ObjectType,
        preview_object_key: string | null = null
    ) {
        this.object_key = object_key;
        this.sha256_hash = sha256_hash;
        this.size_bytes = size_bytes;
        this.mime_type = mime_type;
        this.fk_broker = fk_broker;
        this.fk_uploader = fk_uploader;
        this.thumbnail_object_key = thumbnail_object_key;
        this.creation_timestamp = creation_timestamp;
        this.filename = filename;
        this.hls_master_playlist = hls_master_playlist;
        this.hls_disabled = hls_disabled;
        this.hls_locked_at = hls_locked_at;
        this.thumbnail_locked_at = thumbnail_locked_at;
        this.hls_fail_count = hls_fail_count;
        this.thumbnail_fail_count = thumbnail_fail_count;
        this.thumbnail_disabled = thumbnail_disabled;
        this.metadata_locked_at = metadata_locked_at;
        this.metadata_fail_count = metadata_fail_count;
        this.object_type = object_type;
        this.preview_object_key = preview_object_key;
    }
}

export class Broker {
    pk: number;
    name: string;
    bucket: string;
    endpoint: string;
    access_key: string;
    secret_key: string;
    is_aws_region: boolean;
    remove_duplicate_files: boolean;
    fk_owner: number;
    creation_timestamp: string;
    hls_enabled: boolean;
    enable_presigned_get: boolean;
    is_system_bucket: boolean;
    description: string | null | undefined;
    total_quota: number | null | undefined;
    disable_uploads: boolean;

    constructor(
        pk: number,
        name: string,
        bucket: string,
        endpoint: string,
        access_key: string,
        secret_key: string,
        is_aws_region: boolean,
        remove_duplicate_files: boolean,
        fk_owner: number,
        creation_timestamp: string,
        hls_enabled: boolean,
        enable_presigned_get: boolean = true,
        is_system_bucket: boolean = false,
        description: string | null | undefined,
        total_quota: number | null | undefined,
        disable_uploads: boolean
    ) {
        this.pk = pk;
        this.name = name;
        this.bucket = bucket;
        this.endpoint = endpoint;
        this.access_key = access_key;
        this.secret_key = secret_key;
        this.is_aws_region = is_aws_region;
        this.remove_duplicate_files = remove_duplicate_files;
        this.fk_owner = fk_owner;
        this.creation_timestamp = creation_timestamp;
        this.hls_enabled = hls_enabled;
        this.enable_presigned_get = enable_presigned_get;
        this.is_system_bucket = is_system_bucket;
        this.description = description;
        this.total_quota = total_quota;
        this.disable_uploads = disable_uploads;
    }
}

export class BrokerAvailability {
    broker: Broker;
    used_bytes: number;
    used_quota: number;
    quota_bytes: number | null | undefined;

    constructor(broker: Broker, used_bytes: number, used_quota: number, quota_bytes: number | null | undefined) {
        this.broker = broker;
        this.used_bytes = used_bytes;
        this.used_quota = used_quota;
        this.quota_bytes = quota_bytes;
    }
}

export class BrokerDetailed {
    pk: number;
    name: string;
    description: string | null | undefined;
    bucket: string;
    endpoint: string;
    access_key: string | null | undefined;
    secret_key: string | null | undefined;
    is_aws_region: boolean;
    remove_duplicate_files: boolean;
    owner: UserPublic;
    creation_timestamp: string;
    hls_enabled: boolean;
    enable_presigned_get: boolean;
    is_system_bucket: boolean;
    total_quota: number | null | undefined;
    disable_uploads: boolean;
    is_public: boolean;
    is_admin: boolean;
    used_bytes: number;
    used_quota: number;
    quota_bytes: number | null | undefined;
    total_used_bytes: number | null | undefined;

    constructor(
        pk: number,
        name: string,
        description: string | null | undefined,
        bucket: string,
        endpoint: string,
        access_key: string | null | undefined,
        secret_key: string | null | undefined,
        is_aws_region: boolean,
        remove_duplicate_files: boolean,
        owner: UserPublic,
        creation_timestamp: string,
        hls_enabled: boolean,
        enable_presigned_get: boolean,
        is_system_bucket: boolean,
        total_quota: number | null | undefined,
        disable_uploads: boolean,
        is_public: boolean,
        is_admin: boolean,
        used_bytes: number,
        used_quota: number,
        quota_bytes: number | null | undefined,
        total_used_bytes: number | null | undefined
    ) {
        this.pk = pk;
        this.name = name;
        this.description = description;
        this.bucket = bucket;
        this.endpoint = endpoint;
        this.access_key = access_key;
        this.secret_key = secret_key;
        this.is_aws_region = is_aws_region;
        this.remove_duplicate_files = remove_duplicate_files;
        this.owner = owner;
        this.creation_timestamp = creation_timestamp;
        this.hls_enabled = hls_enabled;
        this.enable_presigned_get = enable_presigned_get;
        this.is_system_bucket = is_system_bucket;
        this.total_quota = total_quota;
        this.disable_uploads = disable_uploads;
        this.is_public = is_public;
        this.is_admin = is_admin;
        this.used_bytes = used_bytes;
        this.used_quota = used_quota;
        this.quota_bytes = quota_bytes;
        this.total_used_bytes = total_used_bytes;
    }
}

export function updateBrokerWithValues(current: BrokerDetailed, values: Broker): BrokerDetailed {
    return {
        ...current,
        name: values.name,
        description: values.description,
        bucket: values.bucket,
        endpoint: values.endpoint,
        access_key: values.access_key,
        secret_key: values.secret_key,
        is_aws_region: values.is_aws_region,
        remove_duplicate_files: values.remove_duplicate_files,
        creation_timestamp: values.creation_timestamp,
        hls_enabled: values.hls_enabled,
        enable_presigned_get: values.enable_presigned_get,
        is_system_bucket: values.is_system_bucket,
        total_quota: values.total_quota,
        disable_uploads: values.disable_uploads,
    };
}

export function isBrokerDetailed(broker: Broker | BrokerDetailed | null): broker is BrokerDetailed {
    return !!broker && "owner" in broker && "is_admin" in broker && "used_bytes" in broker;
}

export type BrokerAuditAction =
    | "edit"
    | "bucket_connection_edit"
    | "access_granted"
    | "access_revoked"
    | "access_quota_edit"
    | "access_admin_promote"
    | "access_admin_demote"
    | "disable_uploads"
    | "enable_uploads";

export interface BrokerAuditLogInnerJoined {
    pk: number;
    user: UserPublic;
    action: BrokerAuditAction;
    target_group: UserGroup | null | undefined;
    new_quota: number | null | undefined;
    creation_timestamp: string;
    target_user: UserPublic | null | undefined;
}

export interface BrokerAccess {
    pk: number;
    fk_broker: number;
    fk_granted_group: number | null | undefined;
    write: boolean;
    quota: number | null | undefined;
    fk_granted_by: number;
    creation_timestamp: string;
    fk_target_user: number | null | undefined;
    is_public: boolean;
}

export class Tag {
    pk: number;
    tag_name: string;
    creation_timestamp: string;
    fk_create_user: number;
    edit_timestamp: string;
    fk_edit_user: number;
    tag_category: string | null | undefined;
    auto_match_condition_post: string | null | undefined;
    auto_match_condition_collection: string | null | undefined;

    constructor(
        pk: number,
        tag_name: string,
        creation_timestamp: string,
        fk_create_user: number,
        edit_timestamp: string,
        fk_edit_user: number,
        tag_category: string | null | undefined,
        auto_match_condition_post: string | null | undefined,
        auto_match_condition_collection: string | null | undefined
    ) {
        this.pk = pk;
        this.tag_name = tag_name;
        this.creation_timestamp = creation_timestamp;
        this.fk_create_user = fk_create_user;
        this.edit_timestamp = edit_timestamp;
        this.fk_edit_user = fk_edit_user;
        this.tag_category = tag_category;
        this.auto_match_condition_post = auto_match_condition_post;
        this.auto_match_condition_collection = auto_match_condition_collection;
    }
}

export class TagCategory {
    id: string;
    label: string;
    auto_match_condition_post: string | null | undefined;
    auto_match_condition_collection: string | null | undefined;

    constructor(
        id: string,
        label: string,
        auto_match_condition_post: string | null | undefined,
        auto_match_condition_collection: string | null | undefined
    ) {
        this.id = id;
        this.label = label;
        this.auto_match_condition_post = auto_match_condition_post;
        this.auto_match_condition_collection = auto_match_condition_collection;
    }
}

export function sortTags(a: Tag, b: Tag): number {
    if (!a.tag_category && !b.tag_category) return a.tag_name.localeCompare(b.tag_name);
    if (!a.tag_category) return 1;
    if (!b.tag_category) return -1;
    return a.tag_category.localeCompare(b.tag_category) || a.tag_name.localeCompare(b.tag_name);
}

export function sortTagUsages(a: TagUsage, b: TagUsage): number {
    return sortTags(a.tag, b.tag);
}

export function getIconForTagCategory(tagCategory: string): ReactElement | undefined {
    switch (tagCategory) {
        case "album":
            return <Album />;
        case "artist":
            return <Palette />;
        case "character":
            return <Face />;
        case "game":
            return <SportsEsports />;
        case "genre":
            return <TheaterComedy />;
        case "series":
            return <LocalMovies />;
        case "type":
            return <Save />;
        default:
            return undefined;
    }
}

export class TagUsage {
    tag: Tag;
    auto_matched: boolean;

    constructor(tag: Tag, auto_matched: boolean) {
        this.tag = tag;
        this.auto_matched = auto_matched;
    }
}

export class TagEdge {
    fk_parent: number;
    fk_child: number;

    constructor(fk_parent: number, fk_child: number) {
        this.fk_parent = fk_parent;
        this.fk_child = fk_child;
    }
}

export class TagDetailed {
    pk: number;
    tag_name: string;
    creation_timestamp: string;
    create_user: UserPublic;
    edit_timestamp: string;
    edit_user: UserPublic;
    tag_category: TagCategory | null | undefined;
    auto_match_condition_post: string | null | undefined;
    auto_match_condition_collection: string | null | undefined;
    parents: Tag[];
    aliases: Tag[];

    constructor(
        pk: number,
        tag_name: string,
        creation_timestamp: string,
        create_user: UserPublic,
        edit_timestamp: string,
        edit_user: UserPublic,
        tag_category: TagCategory | null | undefined,
        auto_match_condition_post: string | null | undefined,
        auto_match_condition_collection: string | null | undefined,
        parents: Tag[],
        aliases: Tag[]
    ) {
        this.pk = pk;
        this.tag_name = tag_name;
        this.creation_timestamp = creation_timestamp;
        this.create_user = create_user;
        this.edit_timestamp = edit_timestamp;
        this.edit_user = edit_user;
        this.tag_category = tag_category;
        this.auto_match_condition_post = auto_match_condition_post;
        this.auto_match_condition_collection = auto_match_condition_collection;
        this.parents = parents;
        this.aliases = aliases;
    }
}

export type UserGroupPublic = Pick<UserGroup, "pk" | "name" | "is_public">;

export class UserGroup {
    pk: number;
    name: string;
    is_public: boolean;
    fk_owner: number;
    creation_timestamp: string;

    constructor(pk: number, name: string, is_public: boolean, fk_owner: number, creation_timestamp: string) {
        this.pk = pk;
        this.name = name;
        this.is_public = is_public;
        this.fk_owner = fk_owner;
        this.creation_timestamp = creation_timestamp;
    }
}

export class UserGroupDetailed {
    pk: number;
    name: string;
    is_public: boolean;
    owner: UserPublic;
    creation_timestamp: string;
    description: string | null | undefined;
    allow_member_invite: boolean;
    avatar_object_key: string | null | undefined;
    create_user: UserPublic;
    edit_timestamp: string;
    edit_user: UserPublic;
    tags: TagUsage[] | undefined;
    is_editable: boolean;
    user_can_invite: boolean;

    constructor(
        pk: number,
        name: string,
        is_public: boolean,
        owner: UserPublic,
        creation_timestamp: string,
        description: string | null | undefined,
        allow_member_invite: boolean,
        avatar_object_key: string | null | undefined,
        create_user: UserPublic,
        edit_timestamp: string,
        edit_user: UserPublic,
        tags: TagUsage[] | undefined,
        is_editable: boolean,
        user_can_invite: boolean
    ) {
        this.pk = pk;
        this.name = name;
        this.is_public = is_public;
        this.owner = owner;
        this.creation_timestamp = creation_timestamp;
        this.description = description;
        this.allow_member_invite = allow_member_invite;
        this.avatar_object_key = avatar_object_key;
        this.create_user = create_user;
        this.edit_timestamp = edit_timestamp;
        this.edit_user = edit_user;
        this.tags = tags;
        this.is_editable = is_editable;
        this.user_can_invite = user_can_invite;
    }
}

export class UserGroupMembership {
    fk_group: number;
    fk_user: number;
    administrator: boolean;
    is_owner: boolean;
    revoked: boolean;
    fk_granted_by: number;
    creation_timestamp: string;

    constructor(
        fk_group: number,
        fk_user: number,
        administrator: boolean,
        is_owner: boolean,
        revoked: boolean,
        fk_granted_by: number,
        creation_timestamp: string
    ) {
        this.fk_group = fk_group;
        this.fk_user = fk_user;
        this.administrator = administrator;
        this.is_owner = is_owner;
        this.revoked = revoked;
        this.fk_granted_by = fk_granted_by;
        this.creation_timestamp = creation_timestamp;
    }
}

export class UserGroupMembershipDetailed {
    group: UserGroupDetailed;
    user: UserPublic;
    administrator: boolean;
    is_owner: boolean;
    revoked: boolean;
    granted_by: UserPublic;
    creation_timestamp: string;

    constructor(
        group: UserGroupDetailed,
        user: UserPublic,
        administrator: boolean,
        is_owner: boolean,
        revoked: boolean,
        granted_by: UserPublic,
        creation_timestamp: string
    ) {
        this.group = group;
        this.user = user;
        this.administrator = administrator;
        this.is_owner = is_owner;
        this.revoked = revoked;
        this.granted_by = granted_by;
        this.creation_timestamp = creation_timestamp;
    }
}

export class UserGroupJoined {
    group: UserGroupDetailed;
    membership: UserGroupMembershipInnerJoined | null | undefined;
    tags: TagUsage[];

    constructor(
        group: UserGroupDetailed,
        membership: UserGroupMembershipInnerJoined | null | undefined,
        tags: TagUsage[]
    ) {
        this.group = group;
        this.membership = membership;
        this.tags = tags;
    }
}

export class UserGroupMembershipInnerJoined {
    user: UserPublic;
    administrator: boolean;
    is_owner: boolean;
    revoked: boolean;
    granted_by: UserPublic;
    creation_timestamp: string;

    constructor(
        user: UserPublic,
        administrator: boolean,
        is_owner: boolean,
        revoked: boolean,
        granted_by: UserPublic,
        creation_timestamp: string
    ) {
        this.user = user;
        this.administrator = administrator;
        this.is_owner = is_owner;
        this.revoked = revoked;
        this.granted_by = granted_by;
        this.creation_timestamp = creation_timestamp;
    }
}

export class UserGroupInvite {
    code: string;
    fk_user_group: number;
    fk_create_user: number;
    fk_invited_user: number | null | undefined;
    creation_timestamp: string;
    expiration_timestamp: string | null | undefined;
    last_used_timestamp: string | null | undefined;
    max_uses: number | null | undefined;
    uses_count: number;
    revoked: boolean;

    constructor(
        code: string,
        fk_user_group: number,
        fk_create_user: number,
        fk_invited_user: number | null | undefined,
        creation_timestamp: string,
        expiration_timestamp: string | null | undefined,
        last_used_timestamp: string | null | undefined,
        max_uses: number | null | undefined,
        uses_count: number,
        revoked: boolean
    ) {
        this.code = code;
        this.fk_user_group = fk_user_group;
        this.fk_create_user = fk_create_user;
        this.fk_invited_user = fk_invited_user;
        this.creation_timestamp = creation_timestamp;
        this.expiration_timestamp = expiration_timestamp;
        this.last_used_timestamp = last_used_timestamp;
        this.max_uses = max_uses;
        this.uses_count = uses_count;
        this.revoked = revoked;
    }
}

export class UserGroupInviteDetailed {
    code: string;
    user_group: UserGroupDetailed;
    create_user: UserPublic;
    invited_user: UserPublic | null | undefined;
    creation_timestamp: string;
    expiration_timestamp: string | null | undefined;
    last_used_timestamp: string | null | undefined;
    max_uses: number | null | undefined;
    uses_count: number;
    revoked: boolean;

    constructor(
        code: string,
        user_group: UserGroupDetailed,
        create_user: UserPublic,
        invited_user: UserPublic | null | undefined,
        creation_timestamp: string,
        expiration_timestamp: string | null | undefined,
        last_used_timestamp: string | null | undefined,
        max_uses: number | null | undefined,
        uses_count: number,
        revoked: boolean
    ) {
        this.code = code;
        this.user_group = user_group;
        this.create_user = create_user;
        this.invited_user = invited_user;
        this.creation_timestamp = creation_timestamp;
        this.expiration_timestamp = expiration_timestamp;
        this.last_used_timestamp = last_used_timestamp;
        this.max_uses = max_uses;
        this.uses_count = uses_count;
        this.revoked = revoked;
    }
}

export type UserGroupAuditAction =
    | "edit"
    | "join"
    | "invite"
    | "revoke_invite"
    | "leave"
    | "kick"
    | "ban"
    | "unban"
    | "admin_promote"
    | "admin_demote"
    | "avatar_change";

export class UserGroupAuditLogInnerJoined {
    pk: number;
    user: UserPublic;
    action: UserGroupAuditAction;
    target_user: UserPublic | null | undefined;
    invite_code: string | null | undefined;
    reason: string | null | undefined;
    creation_timestamp: string;

    constructor(
        pk: number,
        user: UserPublic,
        action: UserGroupAuditAction,
        target_user: UserPublic | null | undefined,
        invite_code: string | null | undefined,
        reason: string | null | undefined,
        creation_timestamp: string
    ) {
        this.pk = pk;
        this.user = user;
        this.action = action;
        this.target_user = target_user;
        this.invite_code = invite_code;
        this.reason = reason;
        this.creation_timestamp = creation_timestamp;
    }
}

export class UserGroupInviteInnerJoined {
    code: string;
    create_user: UserPublic;
    invited_user: UserPublic | null | undefined;
    creation_timestamp: string;
    expiration_timestamp: string | null | undefined;
    last_used_timestamp: string | null | undefined;
    max_uses: number | null | undefined;
    uses_count: number;
    revoked: boolean;
    active: boolean;

    constructor(
        code: string,
        create_user: UserPublic,
        invited_user: UserPublic | null | undefined,
        creation_timestamp: string,
        expiration_timestamp: string | null | undefined,
        last_used_timestamp: string | null | undefined,
        max_uses: number | null | undefined,
        uses_count: number,
        revoked: boolean,
        active: boolean
    ) {
        this.code = code;
        this.create_user = create_user;
        this.invited_user = invited_user;
        this.creation_timestamp = creation_timestamp;
        this.expiration_timestamp = expiration_timestamp;
        this.last_used_timestamp = last_used_timestamp;
        this.max_uses = max_uses;
        this.uses_count = uses_count;
        this.revoked = revoked;
        this.active = active;
    }
}

export class BrokerAccessInnerJoined {
    pk: number;
    broker: Broker;
    write: boolean;
    quota: number | null | undefined;
    used_bytes: number;
    used_quota: number;
    granted_by: UserPublic;
    creation_timestamp: string;

    constructor(
        pk: number,
        broker: Broker,
        write: boolean,
        quota: number | null | undefined,
        used_bytes: number,
        used_quota: number,
        granted_by: UserPublic,
        creation_timestamp: string
    ) {
        this.pk = pk;
        this.broker = broker;
        this.write = write;
        this.quota = quota;
        this.used_bytes = used_bytes;
        this.used_quota = used_quota;
        this.granted_by = granted_by;
        this.creation_timestamp = creation_timestamp;
    }
}

export class GroupAccessDefinition {
    group_pk: number;
    write: boolean;

    constructor(group_pk: number, write: boolean) {
        this.group_pk = group_pk;
        this.write = write;
    }
}

export class PostGroupAccessDetailed {
    fk_post: number;
    write: boolean;
    fk_granted_by: number;
    creation_timestamp: string;
    granted_group: UserGroupPublic;

    constructor(
        fk_post: number,
        write: boolean,
        fk_granted_by: number,
        creation_timestamp: string,
        granted_group: UserGroupPublic
    ) {
        this.fk_post = fk_post;
        this.write = write;
        this.fk_granted_by = fk_granted_by;
        this.creation_timestamp = creation_timestamp;
        this.granted_group = granted_group;
    }
}

export class PostCollectionGroupAccessDetailed {
    fk_post_collection: number;
    write: boolean;
    fk_granted_by: number;
    creation_timestamp: string;
    granted_group: UserGroupPublic;

    constructor(
        fk_post_collection: number,
        write: boolean,
        fk_granted_by: number,
        creation_timestamp: string,
        granted_group: UserGroupPublic
    ) {
        this.fk_post_collection = fk_post_collection;
        this.write = write;
        this.fk_granted_by = fk_granted_by;
        this.creation_timestamp = creation_timestamp;
        this.granted_group = granted_group;
    }
}

export class AnalyzeQueryRequest {
    cursor_pos: number | null | undefined;
    query: string;
    scope: string;

    constructor(cursor_pos: number | null | undefined, query: string, scope: string) {
        this.cursor_pos = cursor_pos;
        this.query = query;
        this.scope = scope;
    }
}

export class Location {
    start: number;
    end: number;

    constructor(start: number, end: number) {
        this.start = start;
        this.end = end;
    }
}

export class CompilerError {
    location: Location;
    msg: string;

    constructor(location: Location, msg: string) {
        this.location = location;
        this.msg = msg;
    }
}

export class QueryCompilationError {
    phase: string;
    errors: CompilerError[];

    constructor(phase: string, errors: CompilerError[]) {
        this.phase = phase;
        this.errors = errors;
    }
}

export class QueryAutocompleteSuggestionType {
    name: string;
    prefix: string;

    constructor(name: string, prefix: string) {
        this.name = name;
        this.prefix = prefix;
    }
}

export class QueryAutocompleteSuggestion {
    text: string;
    display: string;
    target_location: Location;
    suggestion_type: QueryAutocompleteSuggestionType;

    constructor(
        text: string,
        display: string,
        target_location: Location,
        suggestion_type: QueryAutocompleteSuggestionType
    ) {
        this.text = text;
        this.display = display;
        this.target_location = target_location;
        this.suggestion_type = suggestion_type;
    }
}

export class AnalyzeQueryResponse {
    error: QueryCompilationError | null | undefined;
    suggestions: QueryAutocompleteSuggestion[];

    constructor(error: QueryCompilationError | null | undefined, suggestions: QueryAutocompleteSuggestion[]) {
        this.error = error;
        this.suggestions = suggestions;
    }
}

export class DeletePostsResponse {
    deleted_posts: Post[];
    deleted_objects: S3Object[];

    constructor(deleted_posts: Post[], deleted_objects: S3Object[]) {
        this.deleted_posts = deleted_posts;
        this.deleted_objects = deleted_objects;
    }
}

export class DeletePostCollectionsResponse {
    deleted_post_collections: PostCollection[];

    constructor(deleted_post_collections: PostCollection[]) {
        this.deleted_post_collections = deleted_post_collections;
    }
}

export interface S3ObjectMetadata {
    object_key: string;
    file_type: string | undefined;
    file_type_extension: string | undefined;
    mime_type: string | undefined;
    title: string | undefined;
    artist: string | undefined;
    album: string | undefined;
    album_artist: string | undefined;
    composer: string | undefined;
    genre: string | undefined;
    date: string | undefined;
    track_number: number | undefined;
    track_count: number | undefined;
    disc_number: number | undefined;
    disc_count: number | undefined;
    duration: string | undefined;
    width: number | undefined;
    height: number | undefined;
    size: number | undefined;
    bit_rate: number | undefined;
    format_name: string | undefined;
    format_long_name: string | undefined;
    video_stream_count: number;
    video_codec_name: string | undefined;
    video_codec_long_name: string | undefined;
    video_frame_rate: number | undefined;
    video_bit_rate_max: number | undefined;
    audio_stream_count: number;
    audio_codec_name: string | undefined;
    audio_codec_long_name: string | undefined;
    audio_sample_rate: number | undefined;
    audio_channels: number | undefined;
    audio_bit_rate_max: number | undefined;
    raw: object;
    loaded: boolean;
}
