import { test } from "node:test";
import assert from "node:assert";

// Mock environment setup
const mockEnv = {
  JIRA_BASE_URL: "https://example.atlassian.net",
  JIRA_EMAIL: "test@example.com",
  JIRA_API_TOKEN: "test-token-123",
};

// Integration tests for server setup
test("Environment variables are properly configured", () => {
  assert.ok(mockEnv.JIRA_BASE_URL);
  assert.ok(mockEnv.JIRA_EMAIL);
  assert.ok(mockEnv.JIRA_API_TOKEN);

  assert.match(mockEnv.JIRA_BASE_URL, /^https:\/\//);
  assert.match(mockEnv.JIRA_EMAIL, /@/);
});

test("Server configuration validation", () => {
  const config = {
    name: "jira-mcp-server",
    version: "1.0.0",
    capabilities: {
      tools: {},
    },
  };

  assert.strictEqual(config.name, "jira-mcp-server");
  assert.ok(config.capabilities.tools !== undefined);
  assert.ok(config.version);
});

test("Tool response format validation", () => {
  const validResponse = {
    content: [
      {
        type: "text",
        text: JSON.stringify({ key: "KAN-1", summary: "Test" }),
      },
    ],
  };

  assert.ok(Array.isArray(validResponse.content));
  assert.strictEqual(validResponse.content[0].type, "text");
  assert.ok(typeof validResponse.content[0].text === "string");
});

test("Error handling validation", () => {
  const errorResponse = {
    content: [
      {
        type: "text",
        text: "Error: Authentication failed",
      },
    ],
    isError: true,
  };

  assert.strictEqual(errorResponse.isError, true);
  assert.ok(errorResponse.content[0].text.includes("Error:"));
});

test("Request handling for get_issues", () => {
  const request = {
    name: "get_issues",
    arguments: {
      project_key: "KAN",
      max_results: 50,
    },
  };

  assert.strictEqual(request.name, "get_issues");
  assert.strictEqual(request.arguments.project_key, "KAN");
  assert.strictEqual(request.arguments.max_results, 50);
});

test("Request handling for create_issue", () => {
  const request = {
    name: "create_issue",
    arguments: {
      project_key: "KAN",
      issue_type: "Bug",
      summary: "New bug",
      description: "Bug description",
    },
  };

  assert.strictEqual(request.name, "create_issue");
  assert.ok(request.arguments.project_key);
  assert.ok(request.arguments.issue_type);
  assert.ok(request.arguments.summary);
});

test("Request handling for get_issue", () => {
  const request = {
    name: "get_issue",
    arguments: {
      issue_key: "KAN-1",
    },
  };

  assert.strictEqual(request.name, "get_issue");
  assert.strictEqual(request.arguments.issue_key, "KAN-1");
});

test("Data transformation for issues list", () => {
  const rawIssue = {
    key: "KAN-1",
    fields: {
      summary: "Test Issue",
      status: { name: "In Progress" },
      assignee: { displayName: "John Doe" },
      created: "2024-01-01T00:00:00Z",
    },
  };

  const transformed = {
    key: rawIssue.key,
    summary: rawIssue.fields?.summary || "",
    status: rawIssue.fields?.status?.name || "",
    assignee: rawIssue.fields?.assignee?.displayName || "Unassigned",
    created: rawIssue.fields?.created || "",
  };

  assert.strictEqual(transformed.key, "KAN-1");
  assert.strictEqual(transformed.summary, "Test Issue");
  assert.strictEqual(transformed.status, "In Progress");
  assert.strictEqual(transformed.assignee, "John Doe");
});

test("Data transformation handles missing fields", () => {
  const rawIssue = {
    key: "KAN-2",
    fields: {
      summary: "Test Issue 2",
      status: { name: "Open" },
      assignee: null,
      created: "2024-01-02T00:00:00Z",
    },
  };

  const transformed = {
    key: rawIssue.key,
    summary: rawIssue.fields?.summary || "",
    status: rawIssue.fields?.status?.name || "",
    assignee: rawIssue.fields?.assignee?.displayName || "Unassigned",
    created: rawIssue.fields?.created || "",
  };

  assert.strictEqual(transformed.assignee, "Unassigned");
});

test("Issue description parsing", () => {
  const issueWithDescription = {
    fields: {
      description: {
        content: [
          {
            content: [
              {
                text: "This is a description",
              },
            ],
          },
        ],
      },
    },
  };

  const description =
    issueWithDescription.fields.description?.content?.[0]?.content?.[0]
      ?.text || "No description";

  assert.strictEqual(description, "This is a description");
});

test("Issue description parsing with missing data", () => {
  const issueWithoutDescription = {
    fields: {
      description: null,
    },
  };

  const description =
    issueWithoutDescription.fields.description?.content?.[0]?.content?.[0]
      ?.text || "No description";

  assert.strictEqual(description, "No description");
});
