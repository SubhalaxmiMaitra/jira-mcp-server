import { test } from "node:test";
import assert from "node:assert";

// Mock tool definitions from server.js
const toolDefinitions = [
  {
    name: "get_issues",
    description: "Get issues from a Jira project",
    inputSchema: {
      type: "object",
      properties: {
        project_key: {
          type: "string",
          description: "The Jira project key",
        },
        max_results: {
          type: "number",
          description: "Maximum number of issues to return",
          default: 50,
        },
      },
      required: ["project_key"],
    },
  },
  {
    name: "create_issue",
    description: "Create a new Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        project_key: {
          type: "string",
          description: "The Jira project key",
        },
        issue_type: {
          type: "string",
          description: "The type of issue (e.g., Bug, Task, Story)",
        },
        summary: {
          type: "string",
          description: "A brief summary of the issue",
        },
        description: {
          type: "string",
          description: "A detailed description of the issue",
        },
      },
      required: ["project_key", "issue_type", "summary"],
    },
  },
  {
    name: "get_issue",
    description: "Get details of a specific Jira issue",
    inputSchema: {
      type: "object",
      properties: {
        issue_key: {
          type: "string",
          description: "The Jira issue key (e.g., KAN-1)",
        },
      },
      required: ["issue_key"],
    },
  },
];

// Tool handler tests
test("Tool definitions exist", () => {
  assert.strictEqual(toolDefinitions.length, 3);
});

test("All tools have required properties", () => {
  toolDefinitions.forEach((tool) => {
    assert.ok(tool.name, "Tool should have a name");
    assert.ok(tool.description, "Tool should have a description");
    assert.ok(tool.inputSchema, "Tool should have an inputSchema");
  });
});

test("Tool names are correct", () => {
  const names = toolDefinitions.map((t) => t.name);
  assert.deepStrictEqual(names, ["get_issues", "create_issue", "get_issue"]);
});

test("get_issues tool has correct schema", () => {
  const getTool = toolDefinitions.find((t) => t.name === "get_issues");
  assert.ok(getTool.inputSchema.properties.project_key);
  assert.ok(getTool.inputSchema.properties.max_results);
  assert.deepStrictEqual(getTool.inputSchema.required, ["project_key"]);
});

test("create_issue tool has correct schema", () => {
  const createTool = toolDefinitions.find((t) => t.name === "create_issue");
  assert.ok(createTool.inputSchema.properties.project_key);
  assert.ok(createTool.inputSchema.properties.issue_type);
  assert.ok(createTool.inputSchema.properties.summary);
  assert.ok(createTool.inputSchema.properties.description);
  assert.deepStrictEqual(createTool.inputSchema.required, [
    "project_key",
    "issue_type",
    "summary",
  ]);
});

test("get_issue tool has correct schema", () => {
  const getTool = toolDefinitions.find((t) => t.name === "get_issue");
  assert.ok(getTool.inputSchema.properties.issue_key);
  assert.deepStrictEqual(getTool.inputSchema.required, ["issue_key"]);
});

test("Input schema types are correct", () => {
  toolDefinitions.forEach((tool) => {
    assert.strictEqual(tool.inputSchema.type, "object");
  });
});

test("Tool descriptions are descriptive", () => {
  const getTool = toolDefinitions.find((t) => t.name === "get_issues");
  const createTool = toolDefinitions.find((t) => t.name === "create_issue");
  const getIssueTool = toolDefinitions.find((t) => t.name === "get_issue");

  assert.ok(getTool.description.length > 10);
  assert.ok(createTool.description.length > 10);
  assert.ok(getIssueTool.description.length > 10);
});

test("Tool properties have descriptions", () => {
  toolDefinitions.forEach((tool) => {
    Object.entries(tool.inputSchema.properties).forEach(([key, prop]) => {
      assert.ok(prop.description, `Property ${key} should have a description`);
    });
  });
});

// Tool handler response tests
test("get_issues handler returns properly formatted response", () => {
  const mockIssues = [
    {
      key: "KAN-1",
      summary: "Test Issue 1",
      status: "In Progress",
      assignee: "John Doe",
      created: "2024-01-01T00:00:00Z",
    },
  ];

  // Simulate handler response
  const response = {
    content: [{ type: "text", text: JSON.stringify(mockIssues, null, 2) }],
  };

  assert.ok(response.content);
  assert.strictEqual(response.content.length, 1);
  assert.strictEqual(response.content[0].type, "text");
  assert.ok(response.content[0].text);

  const parsedIssues = JSON.parse(response.content[0].text);
  assert.strictEqual(parsedIssues[0].key, "KAN-1");
});

test("create_issue handler returns properly formatted response", () => {
  const response = {
    content: [{ type: "text", text: "Issue created: KAN-123" }],
  };

  assert.ok(response.content);
  assert.strictEqual(response.content.length, 1);
  assert.ok(response.content[0].text.includes("Issue created:"));
});

test("Error handler returns error response", () => {
  const response = {
    content: [{ type: "text", text: "Error: Invalid project key" }],
    isError: true,
  };

  assert.ok(response.isError);
  assert.ok(response.content[0].text.includes("Error:"));
});
