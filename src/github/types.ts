export type ISODateString = string;
export type UrlString = string;

export enum EventType {
  PushEvent = "PushEvent",
  CreateEvent = "CreateEvent",
  WatchEvent = "WatchEvent",
  ForkEvent = "ForkEvent",
}

export interface Actor {
  id: number;
  login: string;
  display_login: string;
  gravatar_id: string;
  url: UrlString;
  avatar_url: UrlString;
}

export interface RepoRef {
  id: number;
  name: string;
  url: UrlString;
}

export interface OrgRef {
  id: number;
  login: string;
  gravatar_id: string;
  url: UrlString;
  avatar_url: UrlString;
}

export interface BaseEvent {
  id: string;
  type: string;
  actor: Actor;
  repo: RepoRef;
  public: boolean;
  created_at: ISODateString;
  org?: OrgRef;
}

/** PushEvent */
export interface PushPayload {
  repository_id: number;
  push_id: number;
  ref: string;
  head: string;
  before: string;
}

export interface PushEvent extends BaseEvent {
  type: EventType.PushEvent;
  payload: PushPayload;
}

/** CreateEvent */
export interface CreatePayload {
  ref: string;
  ref_type: "branch" | "tag" | string;
  full_ref: string;
  master_branch: string;
  description: string | null;
  pusher_type: string;
}

export interface CreateEvent extends BaseEvent {
  type: EventType.CreateEvent;
  payload: CreatePayload;
}

/** WatchEvent */
export interface WatchPayload {
  action: "started" | string;
}

export interface WatchEvent extends BaseEvent {
  type: EventType.WatchEvent;
  payload: WatchPayload;
  org: OrgRef;
}

/** ForkEvent */
export interface Owner {
  login: string;
  id: number;
  node_id: string;
  avatar_url: UrlString;
  gravatar_id: string;
  url: UrlString;

  html_url: UrlString;
  followers_url: UrlString;
  following_url: UrlString;
  gists_url: UrlString;
  starred_url: UrlString;
  subscriptions_url: UrlString;
  organizations_url: UrlString;
  repos_url: UrlString;
  events_url: UrlString;
  received_events_url: UrlString;

  type: string;
  user_view_type?: string;
  site_admin: boolean;
}

export interface ForkeeRepo {
  id: number;
  node_id: string;
  name: string;
  full_name: string;
  private: boolean;
  owner: Owner;

  html_url: UrlString;
  description: string | null;
  fork: boolean;

  url: UrlString;
  forks_url: UrlString;
  keys_url: UrlString;
  collaborators_url: UrlString;
  teams_url: UrlString;
  hooks_url: UrlString;
  issue_events_url: UrlString;
  events_url: UrlString;
  assignees_url: UrlString;
  branches_url: UrlString;
  tags_url: UrlString;
  blobs_url: UrlString;
  git_tags_url: UrlString;
  git_refs_url: UrlString;
  trees_url: UrlString;
  statuses_url: UrlString;
  languages_url: UrlString;
  stargazers_url: UrlString;
  contributors_url: UrlString;
  subscribers_url: UrlString;
  subscription_url: UrlString;
  commits_url: UrlString;
  git_commits_url: UrlString;
  comments_url: UrlString;
  issue_comment_url: UrlString;
  contents_url: UrlString;
  compare_url: UrlString;
  merges_url: UrlString;
  archive_url: UrlString;
  downloads_url: UrlString;
  issues_url: UrlString;
  pulls_url: UrlString;
  milestones_url: UrlString;
  notifications_url: UrlString;
  labels_url: UrlString;
  releases_url: UrlString;
  deployments_url: UrlString;

  created_at: ISODateString;
  updated_at: ISODateString;
  pushed_at: ISODateString;

  git_url: UrlString;
  ssh_url: UrlString;
  clone_url: UrlString;
  svn_url: UrlString;

  homepage: UrlString | null;
  size: number;

  stargazers_count: number;
  watchers_count: number;
  language: string | null;

  has_issues: boolean;
  has_projects: boolean;
  has_downloads: boolean;
  has_wiki: boolean;
  has_pages: boolean;
  has_discussions: boolean;

  forks_count: number;
  mirror_url: UrlString | null;
  archived: boolean;
  disabled: boolean;

  open_issues_count: number;
  license: unknown | null;
  allow_forking: boolean;
  is_template: boolean;
  web_commit_signoff_required: boolean;
  topics: string[];
  visibility: string;

  forks: number;
  open_issues: number;
  watchers: number;
  default_branch: string;
}

export interface ForkPayload {
  action: "forked" | string;
  forkee: ForkeeRepo;
}

export interface ForkEvent extends BaseEvent {
  type: EventType.ForkEvent;
  payload: ForkPayload;
  org?: OrgRef;
}

export interface UnknownEvent extends BaseEvent {
  type: Exclude<
    EventType,
    | EventType.PushEvent
    | EventType.CreateEvent
    | EventType.WatchEvent
    | EventType.ForkEvent
  >;
  payload: Record<string, unknown>;
}

export type GithubEvent =
  | PushEvent
  | CreateEvent
  | WatchEvent
  | ForkEvent
  | UnknownEvent;
export type GithubEventsResponse = GithubEvent[];
