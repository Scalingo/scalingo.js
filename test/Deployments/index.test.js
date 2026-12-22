import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { expect } from "chai";

import { Client } from "../../src";
import Deployments from "../../src/Deployments";
import { APIError } from "../../src/errors";
import { testDelete, testGetter, testPost } from "../utils/http";

describe("Deployments#find", () => {
  testGetter(
    "https://api.osc-fr1.scalingo.com/v1/apps/testApp/deployments/deploy1234",
    null,
    "deployment",
    (client) => {
      return new Deployments(client).find("testApp", "deploy1234");
    },
  );
});

describe("Deployments#create", () => {
  testPost(
    "https://api.osc-fr1.scalingo.com/v1/apps/toto/deployments",
    null,
    { deployment: { source_url: "some-url" } },
    "deployment",
    (client) => {
      return new Deployments(client).create("toto", {
        source_url: "some-url",
      });
    },
  );
});

describe("Deployments#create with an uploaded source", () => {
  const sourceId = "2a74bbe3-5da8-473c-b2f6-293d3b52d64d";
  const url = "https://api.osc-fr1.scalingo.com/v1/apps/toto/deployments";

  testPost(
    url,
    null,
    { deployment: { source_id: sourceId } },
    "deployment",
    (client) => client.Deployments.create("toto", { source_id: sourceId }),
  );

  it("preserves the expired source error", async () => {
    const mock = new MockAdapter(axios);
    const message = "The source has expired.";
    mock.onPost(url).reply(410, { error: message });

    try {
      await new Client("test-token").Deployments.create("toto", {
        source_id: sourceId,
      }).then(
        () => expect.fail("Deployment creation did not reject"),
        (error) => {
          expect(error).to.be.instanceOf(APIError);
          expect(error.status).to.equal(410);
          expect(error.message).to.equal(message);
        },
      );
    } finally {
      mock.restore();
    }
  });
});

describe("Deployments#logs", () => {
  testGetter(
    "https://api.osc-fr1.scalingo.com/v1/apps/testApp/deployments/deploy1234/output",
    null,
    null,
    (client) => {
      return new Deployments(client).logs("testApp", "deploy1234");
    },
  );
});

describe("Deployments#purge", () => {
  testDelete(
    "https://api.osc-fr1.scalingo.com/v1/apps/testApp/caches/deployment",
    null,
    (client) => {
      return new Deployments(client).purgeCache("testApp");
    },
  );
});
