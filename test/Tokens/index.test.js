import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { expect } from "chai";

import { Client } from "../../src";
import { APIError } from "../../src/errors";
import Tokens from "../../src/Tokens";
import { testDelete, testGetter, testPost, testUpdate } from "../utils/http";

describe("Tokens#list", () => {
  testGetter(
    "https://auth.scalingo.com/v1/tokens",
    null,
    "tokens",
    (client) => {
      return new Tokens(client).all();
    },
  );
});

describe("Tokens#list query parameters", () => {
  const url = "https://auth.scalingo.com/v1/tokens";

  it("lists only active tokens without parameters", async () => {
    const mock = new MockAdapter(axios);
    mock.onGet(url).reply(200, { tokens: [] });

    await new Tokens(new Client("test-token")).all();

    expect(mock.history.get[0].params).to.be.undefined;
  });

  it("requests inactive tokens when include_inactive is set", async () => {
    const tokens = [{ id: "some-id", revoked_at: "2027-01-16T15:40:00.000Z" }];
    const mock = new MockAdapter(axios);
    mock
      .onGet(url, { params: { include_inactive: true } })
      .reply(200, { tokens });

    const result = await new Tokens(new Client("test-token")).all({
      include_inactive: true,
    });

    expect(result).to.deep.eq(tokens);
    expect(mock.history.get[0].params).to.deep.eq({ include_inactive: true });
  });
});

describe("Tokens#create", () => {
  const expectedBody = { name: "some-token" };

  testPost(
    "https://auth.scalingo.com/v1/tokens",
    null,
    expectedBody,
    "token",
    (client) => {
      return new Tokens(client).create("some-token");
    },
  );
});

describe("Tokens#create with a lifetime", () => {
  testPost(
    "https://auth.scalingo.com/v1/tokens",
    null,
    { name: "some-token", expires_in: "30d" },
    "token",
    (client) => {
      return new Tokens(client).create("some-token", { expires_in: "30d" });
    },
  );
});

describe("Tokens#create without expiration", () => {
  testPost(
    "https://auth.scalingo.com/v1/tokens",
    null,
    { name: "some-token", expires_in: null },
    "token",
    (client) => {
      return new Tokens(client).create("some-token", { expires_in: null });
    },
  );
});

describe("Tokens#rotate", () => {
  const url = "https://auth.scalingo.com/v1/tokens/some-id/rotate";

  testUpdate(url, null, "token", (client) => {
    return new Tokens(client).rotate("some-id");
  });

  it("returns an APIError when the token cannot be rotated", async () => {
    const client = new Client("test-token");
    const mock = new MockAdapter(axios);
    mock.onPatch(url).reply(404, { error: "not found" });

    try {
      await new Tokens(client).rotate("some-id");
    } catch (error) {
      expect(error).to.be.an.instanceOf(APIError);
      expect(error.status).to.eq(404);
      expect(error.data).to.deep.eq({ error: "not found" });
      expect(mock.history.patch).to.have.length(1);
      return;
    }
    expect.fail("The method did not throw");
  });
});

describe("Tokens#renew", () => {
  testUpdate(
    "https://auth.scalingo.com/v1/tokens/some-id/renew",
    null,
    "token",
    (client) => {
      return new Tokens(client).renew("some-id");
    },
  );
});

describe("Tokens#revoke", () => {
  const url = "https://auth.scalingo.com/v1/tokens/some-id/revoke";

  it("revokes the token and resolves without a body on a 204", async () => {
    const client = new Client("test-token");
    const mock = new MockAdapter(axios);
    mock.onPatch(url).reply(204);

    const result = await new Tokens(client).revoke("some-id");

    expect(result).to.be.undefined;
    expect(mock.history.patch).to.have.length(1);
    expect(mock.history.patch[0].headers.Authorization).to.eq(
      "Bearer test-token",
    );
    expect(mock.history.patch[0].data).to.be.undefined;
  });

  [
    { status: 404, body: { error: "not found" } },
    { status: 401, body: { error: "unauthorized" } },
  ].forEach(({ status, body }) => {
    it(`returns an APIError when the API responds with ${status}`, async () => {
      const client = new Client("test-token");
      const mock = new MockAdapter(axios);
      mock.onPatch(url).reply(status, body);

      try {
        await new Tokens(client).revoke("some-id");
      } catch (error) {
        expect(error).to.be.an.instanceOf(APIError);
        expect(error.status).to.eq(status);
        expect(error.data).to.deep.eq(body);
        return;
      }
      expect.fail("The method did not throw");
    });
  });
});

describe("Tokens#destroy", () => {
  testDelete("https://auth.scalingo.com/v1/tokens/some-id", null, (client) => {
    return new Tokens(client).destroy("some-id");
  });
});
