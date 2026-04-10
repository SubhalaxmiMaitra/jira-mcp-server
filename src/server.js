#!/usr/bin/env node

import dotenv from "dotenv";
import axios from "axios";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Load environment variables from .env file
dotenv.config();

// Environment variables
const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;

if (!JIRA_BASE_URL || !JIRA_EMAIL || !JIRA_API_TOKEN) {
  throw new Error(
    "Please set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables"
  );
}

// Jira API client
class JiraClient {
  constructor(baseUrl, email, token) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.auth = {
      username: email,
      password: token,
    };
    this.client = axios.create({
      auth: this.auth,
      baseURL: this.baseUrl,
    });
  }

  async getIssues(projectKey, maxResults = 50) {
    try {
      // Use v3 search/jql to find issues, then fetch full details using v2 API
      const url = "/rest/api/3/search/jql";
      const data = {
        jql: `project = ${projectKey} AND type != Epic`,
        expand: "changelog",
      };

      const searchResponse = await this.client.post(url, data);
      const searchResults = searchResponse.data;

      // Fetch full details for each issue using v2 API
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

// Initialize Jira client
const jiraClient = new JiraClient(JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN);

// Create MCP server
const server = new Server({
  name: "jira-mcp-server",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {},
  },
});

// Define tools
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

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: toolDefinitions };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request;

  try {
    if (name === "get_issues") {
      const projectKey = args.project_key;
      const maxResults = args.max_results || 50;
      const data = await jiraClient.getIssues(projectKey, maxResults);

      const issues = data.issues.map((issue) => ({
        key: issue.key,
        summary: issue.fields?.summary || "",
        status: issue.fields?.status?.name || "",
        assignee: issue.fields?.assignee?.displayName || "Unassigned",
        created: issue.fields?.created || "",
      }));

      return {
        content: [{ type: "text", text: JSON.stringify(issues, null, 2) }],
      };
    } else if (name === "create_issue") {
      const { project_key, issue_type, summary, description } = args;
      const result = await jiraClient.createIssue(
        project_key,
        issue_type,
        summary,
        description
      );

      return {
        content: [
          { type: "text", text: `Issue created: ${result.key}` },
        ],
      };
    } else if (name === "get_issue") {
      const issueKey = args.issue_key;
      const data = await jiraClient.getIssue(issueKey);

      const fields = data.fields || {};
      const details = {
        key: data.key,
        summary: fields.summary || "",
        description:
          fields.description?.content?.[0]?.content?.[0]?.text ||
          "No description",
        status: fields.status?.name || "",
        assignee: fields.assignee?.displayName || "Unassigned",
        reporter: fields.reporter?.displayName || "",
        created: fields.created || "",
        updated: fields.updated || "",
      };

      return {
        content: [{ type: "text", text: JSON.stringify(details, null, 2) }],
      };
    } else {
      return {
        content: [{ type: "text", text: `Unknown tool: ${name}` }],
        isError: true,
      };
    }
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error.message}` }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Jira MCP server started");
}

// Export as default for mcp dev
export default server;

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
}
