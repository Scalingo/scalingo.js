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
  /** Also list the tokens expired or revoked recently */
  include_inactive?: boolean;
}
