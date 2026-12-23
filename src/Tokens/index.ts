import axios from "axios";

import { Client } from "..";
import { Token } from "../models/auth/tokens";
import { CreateParams, ListParams } from "../params/auth/tokens";
import { unpackData } from "../utils";

/**
 * Tokens API Client
 */
export class Tokens {
  /** Scalingo API Client */
  _client: Client;

  /**
   * Create a new "thematic" client
   * @param client Scalingo API Client
   */
  constructor(client: Client) {
    this._client = client;
  }

  /**
   * List all known tokens
   * @param params.include_inactive Also list expired and revoked API tokens that have not been deleted. By default, only active tokens are listed.
   * @return A list of tokens
   */
  all(params?: ListParams): Promise<Token[]> {
    return unpackData(
      this._client.authApiClient().get("/tokens", { params }),
      "tokens",
    );
  }

  /**
   * Create a new token
   * @param name The name of the new token
   * @param opts.expires_in Lifetime of the token, null for a token that never expires
   * @return The newly created token
   */
  create(name: string, opts?: CreateParams): Promise<Token> {
    return unpackData(
      this._client.authApiClient().post("/tokens", { name, ...opts }),
      "token",
    );
  }

  /**
   * Rotate a token: the token is revoked and replaced by a new one with the
   * same name and lifetime, a new ID and a new secret
   * @param id The id of the token to rotate
   * @return The newly created token
   */
  rotate(id: string): Promise<Token> {
    return unpackData(
      this._client.authApiClient().patch(`/tokens/${id}/rotate`),
      "token",
    );
  }

  /**
   * Renew a token, through the legacy endpoint of the rotation.
   * Prefer `rotate()` for new usages.
   * @param id The id of the token to renew
   * @return The newly created token
   */
  renew(id: string): Promise<Token> {
    return unpackData(
      this._client.authApiClient().patch(`/tokens/${id}/renew`),
      "token",
    );
  }

  /**
   * Revoke a token
   * @param id The id of the token to revoke
   */
  async revoke(id: string): Promise<void> {
    await unpackData(
      this._client.authApiClient().patch(`/tokens/${id}/revoke`),
    );
  }

  /**
   * Destroy a token
   * @param id The id of the token to destroy
   */
  destroy(id: string): Promise<void> {
    return unpackData(this._client.authApiClient().delete(`/tokens/${id}`));
  }

  /**
   * Exchange a Token for a JWT
   * @param token A valid token
   * @return A valid Bearer Token that can be used against our infrastructure.
   */
  exchange(token: string): Promise<string> {
    const request = axios.post(
      `${this._client._authApiUrl}/v1/tokens/exchange`,
      {},
      {
        auth: {
          username: "",
          password: token,
        },
      },
    );
    return unpackData(request, "token");
  }
}

export default Tokens;
