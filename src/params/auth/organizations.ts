export interface CreateParams {
  /** Name of the organization */
  name: string;
}

export interface IndexParams {
  /** Whether to include the active administrators of each organization */
  with_admins?: boolean;
}

export interface UpdateParams {
  /** Name of the organization */
  name?: string;
}

export interface CreateInvitationParams {
  /** Email address of the person to invite */
  email: string;
}

export interface BulkCreateInvitationsParams {
  /** Email addresses of the people to invite */
  emails: string[];
}

export interface SearchMembersParams {
  /** Case-insensitive term matched against usernames and emails */
  q?: string;
}

export interface EventsParams {
  /** Page number */
  page?: number;
  /** Items per page */
  per_page?: number;
}
