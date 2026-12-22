import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { expect } from "chai";

import { Client } from "../../src";
import { APIError } from "../../src/errors";

describe("Sources#create", () => {
  const url = "https://api.osc-fr1.scalingo.com/v1/sources";

  const source = {
    id: "2a74bbe3-5da8-473c-b2f6-293d3b52d64d",
    upload_url: "https://objects.example.com/upload",
    expired_at: "2026-12-23T13:00:00Z",
  };
  for (const [description, payload] of [
    ["without a download URL", source],
    [
      "with a legacy download URL",
      { ...source, download_url: "https://objects.example.com/download" },
    ],
  ]) {
    it(`returns only upload details ${description}`, async () => {
      const mock = new MockAdapter(axios);
      mock.onPost(url).reply(201, { source: payload });

      try {
        const client = new Client("test-token");
        expect(await client.Sources.create()).to.deep.equal(source);
        expect(mock.history.post[0].data).to.be.undefined;
        expect(mock.history.post[0].headers.Authorization).to.equal(
          "Bearer test-token",
        );
      } finally {
        mock.restore();
      }
    });
  }

  for (const [status, message] of [
    [429, "You can create at most 10 sources per hour."],
    [503, "Source creation is currently disabled."],
  ]) {
    it(`preserves the source creation error for HTTP ${status}`, async () => {
      const mock = new MockAdapter(axios);
      mock.onPost(url).reply(status, { error: message });

      try {
        await new Client("test-token").Sources.create().then(
          () => expect.fail("Source creation did not reject"),
          (error) => {
            expect(error).to.be.instanceOf(APIError);
            expect(error.status).to.equal(status);
            expect(error.message).to.equal(message);
          },
        );
      } finally {
        mock.restore();
      }
    });
  }
});
