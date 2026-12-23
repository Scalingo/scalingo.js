/** Lifetime of an API token, counted from its creation */
export type TokenLifetime = "1h" | "1d" | "7d" | "30d" | "365d";

export interface CreateParams {
  /**
   * Lifetime of the token, null for a token that never expires.
   * When omitted, the API applies its default lifetime.
   */
  expires_in?: TokenLifetime | null;
}

export interface ListParams {
  /** Also list expired and revoked API tokens that have not been deleted. By default, only active tokens are listed. */
  include_inactive?: boolean;
}
