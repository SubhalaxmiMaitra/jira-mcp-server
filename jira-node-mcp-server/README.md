# jira-node-mcp-server

Node.js implementation of the Jira MCP server.

## Setup

1. Change into the Node.js workspace:
   ```bash
   cd jira-node-mcp-server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment example and configure your Jira credentials:
   ```bash
   cp ../.env.example .env
   ```

4. Edit `.env` with your Jira values.

## Run

```bash
npm start
```

## Tests

```bash
npm test
```

## Tools

- `get_issues`: Get issues from a Jira project
- `create_issue`: Create a new Jira issue
- `get_issue`: Get details of a specific issue
