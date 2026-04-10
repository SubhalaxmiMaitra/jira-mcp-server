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

test("Diagnose Jira API endpoints", async () => {
  console.log("\n=== Jira API Diagnostic Test ===\n");

  // Test 1: Verify authentication
  console.log("1. Testing Authentication...");
  try {
    const response = await jiraClient.get("/rest/api/3/myself");
    console.log(`   ✓ Authentication successful`);
    console.log(`   User: ${response.data.displayName}`);
    console.log(`   Email: ${response.data.emailAddress}\n`);
  } catch (error) {
    console.log(`   ✗ Authentication failed: ${error.message}\n`);
    throw error;
  }

  // Test 2: Test various search endpoints
  console.log("2. Testing Search Endpoints...");

  // Try v3 search/jql with POST
  console.log("   a) POST /rest/api/3/search/jql");
  try {
    const response = await jiraClient.post("/rest/api/3/search/jql", {
      jql: "order by created DESC",
      maxResults: 5,
    });
    console.log(`      ✓ Works! Found ${response.data.issues.length} issues\n`);
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.response?.data?.errorMessages?.[0] || error.message}\n`
    );
  }

  // Try v3 search endpoint with GET
  console.log("   b) GET /rest/api/3/search");
  try {
    const response = await jiraClient.get("/rest/api/3/search", {
      params: {
        jql: "order by created DESC",
        maxResults: 5,
      },
    });
    console.log(`      ✓ Works! Found ${response.data.issues.length} issues\n`);
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.response?.data?.errorMessages?.[0] || error.message}\n`
    );
  }

  // Try v2 search endpoint
  console.log("   c) GET /rest/api/2/search");
  try {
    const response = await jiraClient.get("/rest/api/2/search", {
      params: {
        jql: "order by created DESC",
        maxResults: 5,
      },
    });
    console.log(`      ✓ Works! Found ${response.data.issues.length} issues\n`);
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.response?.data?.errorMessages?.[0] || error.message}\n`
    );
  }

  // Test 3: List available fields
  console.log("3. Testing Field Endpoint...");
  console.log("   GET /rest/api/3/field");
  try {
    const response = await jiraClient.get("/rest/api/3/field");
    console.log(
      `      ✓ Works! Found ${response.data.length} available fields\n`
    );
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.response?.data?.errorMessages?.[0] || error.message}\n`
    );
  }

  // Test 4: Check Jira version/serverInfo
  console.log("4. Testing Server Info...");
  console.log("   GET /rest/api/3/serverInfo");
  try {
    const response = await jiraClient.get("/rest/api/3/serverInfo");
    console.log(`      ✓ Jira Version: ${response.data.version}`);
    console.log(`      ✓ Base URL: ${response.data.baseUrl}\n`);
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.message}\n`
    );
  }

  // Test 5: List projects
  console.log("5. Testing Projects Endpoint...");
  console.log("   GET /rest/api/3/project");
  try {
    const response = await jiraClient.get("/rest/api/3/project");
    console.log(`      ✓ Works! Found ${response.data.length} projects`);
    response.data.forEach((project) => {
      console.log(`         - ${project.key}: ${project.name}`);
    });
    console.log();
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.message}\n`
    );
  }

  // Test 6: Try to get one project's issues
  console.log("6. Testing Project-Specific Issues...");
  try {
    const projects = await jiraClient.get("/rest/api/3/project");
    if (projects.data.length > 0) {
      const projectKey = projects.data[0].key;
      console.log(
        `   GET /rest/api/3/issues?jql=project=${projectKey} (limit 5)`
      );

      const response = await jiraClient.get("/rest/api/3/issues", {
        params: {
          jql: `project = ${projectKey}`,
          maxResults: 5,
        },
      });
      console.log(`      ✓ Works! Found ${response.data.issues.length} issues`);
      response.data.issues.forEach((issue) => {
        console.log(
          `         - ${issue.key}: ${issue.fields.summary.substring(0, 50)}`
        );
      });
      console.log();
    }
  } catch (error) {
    console.log(
      `      ✗ Failed: ${error.response?.status} - ${error.response?.data?.errorMessages?.[0] || error.message}\n`
    );
  }
});
