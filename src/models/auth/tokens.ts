export interface Token {
  /** ID of the token */
  id: string;
  /** Name of the token */
  name: string;
  /** Creation date of this token */
  created_at: string;
  /** Date of the last usage of this token */
  last_used_at?: string;
  /** When was the token issued */
  issued_at: string;
  /** Expiration date of the token, null when it never expires */
  expires_at?: string | null;
  /** Date when the token was revoked */
  revoked_at?: string | null;
  /** Actual token (only shown on token creation endpoint) */
  token?: string;
}
