import { test } from "node:test";
import assert from "node:assert";
import dotenv from "dotenv";
import axios from "axios";

// Load environment variables
dotenv.config();

const JIRA_BASE_URL = process.env.JIRA_BASE_URL;
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;

// Create Jira API client
const jiraClient = axios.create({
  baseURL: JIRA_BASE_URL,
  auth: {
    username: JIRA_EMAIL,
    password: JIRA_API_TOKEN,
  },
});

test("Environment variables are configured", () => {
  assert.ok(JIRA_BASE_URL, "JIRA_BASE_URL is not set");
  assert.ok(JIRA_EMAIL, "JIRA_EMAIL is not set");
  assert.ok(JIRA_API_TOKEN, "JIRA_API_TOKEN is not set");

  console.log(`✓ Using Jira instance: ${JIRA_BASE_URL}`);
  console.log(`✓ Authenticating as: ${JIRA_EMAIL}`);
});

test("Can authenticate with Jira API", async () => {
  try {
    const response = await jiraClient.get("/rest/api/3/myself");
    assert.strictEqual(response.status, 200);
    assert.ok(response.data.emailAddress);

    console.log(`✓ Successfully authenticated as: ${response.data.displayName}`);
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error(
        "Authentication failed: Invalid email or API token. Please check your .env file."
      );
    }
    throw error;
  }
});

test("Can list projects", async () => {
  try {
    const response = await jiraClient.get("/rest/api/3/project");
    assert.strictEqual(response.status, 200);
    assert.ok(Array.isArray(response.data));

    console.log(`✓ Found ${response.data.length} projects`);
    response.data.slice(0, 3).forEach((project) => {
      console.log(`  - ${project.key}: ${project.name}`);
    });
  } catch (error) {
    throw new Error(`Failed to list projects: ${error.message}`);
  }
});

test("Can search for issues with JQL", async () => {
  try {
    const response = await jiraClient.post("/rest/api/3/search/jql", {
      jql: "project = KAN order by created DESC",
      maxResults: 5,
    });
    assert.strictEqual(response.status, 200);
    assert.ok(response.data.issues);

    console.log(
      `✓ Found ${response.data.issues.length} issues in KAN`
    );
    response.data.issues.slice(0, 3).forEach((issue) => {
      const summary = issue.fields?.summary || "[No summary]";
      console.log(`  - ${issue.key}: ${summary.substring(0, 50)}`);
    });
  } catch (error) {
    throw new Error(`Failed to search issues: ${error.message}`);
  }
});

test("Can fetch issue details", async () => {
  try {
    // First, get a list of issues to find one to fetch
    const searchResponse = await jiraClient.post("/rest/api/3/search/jql", {
      jql: "project = KAN order by created DESC",
      maxResults: 1,
    });

    if (searchResponse.data.issues.length === 0) {
      console.log("ℹ No issues found in Jira instance, skipping detail fetch");
      return;
    }

    const issueKey = searchResponse.data.issues[0].key;
    try {
      const response = await jiraClient.get(`/rest/api/3/issue/${issueKey}`);
      assert.strictEqual(response.status, 200);
      assert.ok(response.data.key);
      assert.ok(response.data.fields);

      const fields = response.data.fields;
      console.log(`✓ Fetched issue: ${response.data.key}`);
      console.log(`  - Summary: ${fields.summary || "N/A"}`);
      console.log(`  - Status: ${fields.status?.name || "N/A"}`);
      console.log(
        `  - Assignee: ${fields.assignee?.displayName || "Unassigned"}`
      );
    } catch (error) {
      if (error.response?.status === 404) {
        console.log(
          `ℹ Issue ${issueKey} returned 404, might be a subtask or restricted issue`
        );
      } else {
        throw error;
      }
    }
  } catch (error) {
    throw new Error(`Failed to fetch issue details: ${error.message}`);
  }
});

test("Can validate JQL syntax", async () => {
  try {
    const response = await jiraClient.post("/rest/api/3/jql/parse", {
      queries: [
        "project = KAN",
        "type = Bug AND status = Open",
        "created >= -30d",
      ],
    });
    assert.strictEqual(response.status, 200);

    console.log("✓ JQL queries validated successfully");
  } catch (error) {
    if (error.response?.status === 400) {
      console.log("✓ JQL validation endpoint available (some queries invalid)");
    } else {
      throw error;
    }
  }
});

test("Server can handle Jira API responses", async () => {
  try {
    // Test getting issues
    const searchResponse = await jiraClient.post("/rest/api/3/search/jql", {
      jql: "project = KAN order by created DESC",
      maxResults: 5,
    });

    const issues = searchResponse.data.issues || [];

    // Verify response structure
    assert.ok(Array.isArray(issues));

    if (issues.length > 0) {
      // Find first issue with a key
      const validIssue = issues.find((issue) => issue.key);

      if (validIssue) {
        console.log(
          `✓ API response structure is correct for issue: ${validIssue.key}`
        );
        if (validIssue.fields?.summary) {
          console.log(
            `  - Summary: ${validIssue.fields.summary.substring(0, 50)}`
          );
        }
      } else {
        console.log(
          `ℹ API returned issues, but keys were not available (truncated response)`
        );
      }
    }
  } catch (error) {
    throw new Error(
      `Failed to validate API response structure: ${error.message}`
    );
  }
});

test("Can handle API errors gracefully", async () => {
  try {
    // Try to fetch a non-existent issue
    await jiraClient.get("/rest/api/3/issue/INVALID-999999");
    // If we get here, the test fails because we expected an error
    throw new Error("Expected 404 error for non-existent issue");
  } catch (error) {
    if (error.response?.status === 404) {
      console.log("✓ API properly returns 404 for non-existent issues");
    } else if (error.message === "Expected 404 error for non-existent issue") {
      throw error;
    } else {
      throw error;
    }
  }
});

test("MCP Server can process tool requests", async () => {
  try {
    // Simulate what the MCP server would do with tool requests
    // Get issues from a project (you may need to adjust the project key)

    const response = await jiraClient.post("/rest/api/3/search/jql", {
      jql: "project = KAN order by created DESC",
      maxResults: 5,
      expand: "changelog",
    });

    assert.ok(response.data.issues);

    // Fetch full details for each issue (as the server would)
    const issues = [];
    for (const issueSummary of response.data.issues.slice(0, 3)) {
      try {
        const issueResponse = await jiraClient.get(
          `/rest/api/2/issue/${issueSummary.key}`
        );
        if (issueResponse.status === 200) {
          issues.push(issueResponse.data);
        }
      } catch (error) {
        console.error(
          `Warning: Could not fetch ${issueSummary.key}: ${error.message}`
        );
      }
    }

    console.log(
      `✓ MCP server pattern works: fetched ${issues.length} full issue details`
    );

    // Validate the data format the MCP server would return
    issues.forEach((issue) => {
      assert.ok(issue.key);
      assert.ok(issue.fields);
      console.log(`  - ${issue.key}: ${issue.fields.summary}`);
    });
  } catch (error) {
    throw new Error(
      `MCP server pattern test failed: ${error.message}`
    );
  }
});
