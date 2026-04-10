#!/usr/bin/env python3

import os
from dotenv import load_dotenv
import requests
from mcp.server.fastmcp import FastMCP

# Load environment variables from .env file
load_dotenv()

# Environment variables
JIRA_BASE_URL = os.getenv("JIRA_BASE_URL")
JIRA_EMAIL = os.getenv("JIRA_EMAIL")
JIRA_API_TOKEN = os.getenv("JIRA_API_TOKEN")

if not all([JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN]):
    raise ValueError("Please set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables")

# Create MCP server
mcp = FastMCP("jira-mcp-server")

# Jira API client
class JiraClient:
    def __init__(self, base_url: str, email: str, token: str):
        self.base_url = base_url.rstrip('/')
        self.auth = (email, token)
        self.session = requests.Session()
        self.session.auth = self.auth

    def get_issues(self, project_key: str, max_results: int = 50):
        # Use v3 search/jql to find issues, then fetch full details using v2 API
        url = f"{self.base_url}/rest/api/3/search/jql"
        data = {
            "jql": f"project = {project_key} AND type != Epic",
            "expand": "changelog"  # Need expand to get the issue key
        }
        response = self.session.post(url, json=data)
        response.raise_for_status()
        search_results = response.json()
        
        # Fetch full details for each issue using v2 API
        issues = []
        for issue_summary in search_results.get("issues", [])[:max_results]:
            issue_key = issue_summary.get("key")
            if issue_key:
                issue_url = f"{self.base_url}/rest/api/2/issue/{issue_key}"
                issue_response = self.session.get(issue_url)
                if issue_response.status_code == 200:
                    issues.append(issue_response.json())
        
        return {"issues": issues}

    def create_issue(self, project_key: str, issue_type: str, summary: str, description: str = None):
        url = f"{self.base_url}/rest/api/3/issue"
        data = {
            "fields": {
                "project": {"key": project_key},
                "issuetype": {"name": issue_type},
                "summary": summary
            }
        }
        if description:
            data["fields"]["description"] = {
                "type": "doc",
                "version": 1,
                "content": [{"type": "paragraph", "content": [{"type": "text", "text": description}]}]
            }
        response = self.session.post(url, json=data)
        response.raise_for_status()
        return response.json()

    def get_issue(self, issue_key: str):
        url = f"{self.base_url}/rest/api/3/issue/{issue_key}"
        params = {
            "fields": "key,summary,description,status,assignee,reporter,created,updated"
        }
        response = self.session.get(url, params=params)
        response.raise_for_status()
        return response.json()

# Initialize Jira client
jira_client = JiraClient(JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN)

@mcp.tool()
def get_issues(project_key: str, max_results: int = 50) -> str:
    """Get issues from a Jira project"""
    try:
        data = jira_client.get_issues(project_key, max_results)
        issues = []
        for issue in data.get("issues", []):
            fields = issue.get("fields", {})
            issues.append({
                "key": issue["key"],
                "summary": fields.get("summary", ""),
                "status": fields.get("status", {}).get("name", ""),
                "assignee": fields.get("assignee", {}).get("displayName", "Unassigned") if fields.get("assignee") else "Unassigned",
                "created": fields.get("created", "")
            })
        return str(issues)
    except Exception as e:
        return f"Error fetching issues: {str(e)}"

@mcp.tool()
def create_issue(project_key: str, issue_type: str, summary: str, description: str = None) -> str:
    """Create a new Jira issue"""
    try:
        result = jira_client.create_issue(project_key, issue_type, summary, description)
        return f"Issue created: {result['key']}"
    except Exception as e:
        return f"Error creating issue: {str(e)}"

@mcp.tool()
def get_issue(issue_key: str) -> str:
    """Get details of a specific Jira issue"""
    try:
        data = jira_client.get_issue(issue_key)
        issue = data
        fields = issue.get("fields", {})
        details = {
            "key": issue["key"],
            "summary": fields.get("summary", ""),
            "description": fields.get("description", {}).get("content", [{}])[0].get("content", [{}])[0].get("text", "No description") if fields.get("description") else "No description",
            "status": fields.get("status", {}).get("name", ""),
            "assignee": fields.get("assignee", {}).get("displayName", "Unassigned") if fields.get("assignee") else "Unassigned",
            "reporter": fields.get("reporter", {}).get("displayName", "") if fields.get("reporter") else "",
            "created": fields.get("created", ""),
            "updated": fields.get("updated", "")
        }
        return str(details)
    except Exception as e:
        return f"Error fetching issue: {str(e)}"

if __name__ == "__main__":
    mcp.run()