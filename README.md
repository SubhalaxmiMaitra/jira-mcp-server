# Jira MCP Server

An MCP (Model Context Protocol) server that provides tools to interact with Jira using Python.

## Setup

1. Install dependencies:
   ```bash
   pip install -e .
   ```

2. Create a `.env` file in the project root and set your Jira credentials:
   ```
   JIRA_BASE_URL=https://yourcompany.atlassian.net
   JIRA_EMAIL=your.email@example.com
   JIRA_API_TOKEN=your_api_token_here
   ```
   Replace the values with your actual Jira instance URL, email, and API token (create one at https://id.atlassian.com/manage-profile/security/api-tokens).

3. Run the server:
   ```bash
   python src/server.py
   ```

## Tools

- `get_issues`: Get issues from a Jira project
- `create_issue`: Create a new Jira issue
- `get_issue`: Get details of a specific issue

## Usage with MCP Clients

This server uses stdio transport and can be connected to MCP-compatible clients like Claude Desktop or other MCP hosts.