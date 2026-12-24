import { Client } from "..";
import { Source } from "../models/regional/sources";
import { unpackData } from "../utils";

/** Sources API client */
export default class Sources {
  constructor(private readonly client: Client) {}

  /**
   * Allocate a source for uploading a deployment archive.
   * @throws {APIError} When the hourly limit is reached (429) or creation is disabled (503).
   */
  async create(): Promise<Source> {
    const source: Source = await unpackData(
      this.client.apiClient().post("/sources"),
      "source",
    );
    return {
      id: source.id,
      upload_url: source.upload_url,
      expired_at: source.expired_at,
    };
  }
}
