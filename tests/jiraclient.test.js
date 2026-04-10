import { test } from "node:test";
import assert from "node:assert";

// Mock axios for testing
const mockAxios = {
  create: (config) => ({
    post: async (url, data) => {
      if (url === "/rest/api/3/search/jql") {
        return {
          status: 200,
          data: {
            issues: [
              { key: "KAN-1" },
              { key: "KAN-2" },
            ],
          },
        };
      }
      throw new Error("Unknown endpoint");
    },
    get: async (url, options = {}) => {
      if (url.includes("/rest/api/2/issue/")) {
        return {
          status: 200,
          data: {
            key: "KAN-1",
            fields: {
              summary: "Test Issue",
              status: { name: "In Progress" },
              assignee: { displayName: "John Doe" },
              created: "2024-01-01T00:00:00Z",
            },
          },
        };
      }
      if (url.includes("/rest/api/3/issue/")) {
        return {
          status: 200,
          data: {
            key: "KAN-1",
            fields: {
              summary: "Test Issue",
              description: {
                content: [
                  {
                    content: [
                      {
                        text: "Test description",
                      },
                    ],
                  },
                ],
              },
              status: { name: "In Progress" },
              assignee: { displayName: "John Doe" },
              reporter: { displayName: "Jane Doe" },
              created: "2024-01-01T00:00:00Z",
              updated: "2024-01-02T00:00:00Z",
            },
          },
        };
      }
      throw new Error("Unknown endpoint");
    },
  }),
};

// JiraClient class from server.js
class JiraClient {
  constructor(baseUrl, email, token) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.auth = {
      username: email,
      password: token,
    };
    this.client = mockAxios.create({
      auth: this.auth,
      baseURL: this.baseUrl,
    });
  }

  async getIssues(projectKey, maxResults = 50) {
    try {
      const url = "/rest/api/3/search/jql";
      const data = {
        jql: `project = ${projectKey} AND type != Epic`,
        expand: "changelog",
      };

      const searchResponse = await this.client.post(url, data);
      const searchResults = searchResponse.data;

      const issues = [];
      for (const issueSummary of searchResults.issues.slice(0, maxResults)) {
        const issueKey = issueSummary.key;
        if (issueKey) {
          try {
            const issueResponse = await this.client.get(
              `/rest/api/2/issue/${issueKey}`
            );
            if (issueResponse.status === 200) {
              issues.push(issueResponse.data);
            }
          } catch (error) {
            console.error(`Error fetching issue ${issueKey}:`, error.message);
          }
        }
      }

      return { issues };
    } catch (error) {
      throw error;
    }
  }

  async createIssue(projectKey, issueType, summary, description = null) {
    try {
      const url = "/rest/api/3/issue";
      const data = {
        fields: {
          project: { key: projectKey },
          issuetype: { name: issueType },
          summary: summary,
        },
      };

      if (description) {
        data.fields.description = {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: description }],
            },
          ],
        };
      }

      const response = await this.client.post(url, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getIssue(issueKey) {
    try {
      const url = `/rest/api/3/issue/${issueKey}`;
      const params = {
        fields:
          "key,summary,description,status,assignee,reporter,created,updated",
      };

      const response = await this.client.get(url, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }
}

// Tests
test("JiraClient initialization", () => {
  const client = new JiraClient(
    "https://example.atlassian.net/",
    "test@example.com",
    "token123"
  );

  assert.strictEqual(client.baseUrl, "https://example.atlassian.net");
  assert.deepStrictEqual(client.auth, {
    username: "test@example.com",
    password: "token123",
  });
});

test("getIssues returns array of issues", async () => {
  const client = new JiraClient(
    "https://example.atlassian.net",
    "test@example.com",
    "token123"
  );

  const result = await client.getIssues("KAN");
  assert.ok(Array.isArray(result.issues));
  assert.strictEqual(result.issues.length, 2);
  assert.strictEqual(result.issues[0].key, "KAN-1");
});

test("getIssues respects max_results parameter", async () => {
  const client = new JiraClient(
    "https://example.atlassian.net",
    "test@example.com",
    "token123"
  );

  const result = await client.getIssues("KAN", 1);
  assert.strictEqual(result.issues.length, 1);
});

test("getIssue returns issue details", async () => {
  const client = new JiraClient(
    "https://example.atlassian.net",
    "test@example.com",
    "token123"
  );

  const result = await client.getIssue("KAN-1");
  assert.strictEqual(result.key, "KAN-1");
  assert.strictEqual(result.fields.summary, "Test Issue");
  assert.strictEqual(result.fields.status.name, "In Progress");
});

test("getIssue includes all required fields", async () => {
  const client = new JiraClient(
    "https://example.atlassian.net",
    "test@example.com",
    "token123"
  );

  const result = await client.getIssue("KAN-1");
  assert.ok(result.key);
  assert.ok(result.fields.summary);
  assert.ok(result.fields.status);
  assert.ok(result.fields.assignee);
  assert.ok(result.fields.created);
  assert.ok(result.fields.updated);
});

test("JiraClient strips trailing slash from base URL", () => {
  const client1 = new JiraClient(
    "https://example.atlassian.net/",
    "test@example.com",
    "token123"
  );
  const client2 = new JiraClient(
    "https://example.atlassian.net",
    "test@example.com",
    "token123"
  );

  assert.strictEqual(client1.baseUrl, "https://example.atlassian.net");
  assert.strictEqual(client2.baseUrl, "https://example.atlassian.net");
});
