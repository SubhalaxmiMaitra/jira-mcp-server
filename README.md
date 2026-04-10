# Jira MCP Server

An MCP (Model Context Protocol) server that provides tools to interact with Jira. This repository includes both:

- A Python MCP server (`src/server.py`)
- A Node.js MCP server (`src/server.js`)

## Common Setup

1. Create a `.env` file in the project root and set your Jira credentials:
   ```env
   JIRA_BASE_URL=https://your-domain.atlassian.net
   JIRA_EMAIL=your-email@example.com
   JIRA_API_TOKEN=your-api-token
   ```

2. Install dependencies for the runtime you want to use.

---

## Python Setup

1. Install Python dependencies:
   ```bash
   pip install -e .
   ```

2. Run the Python MCP server:
   ```bash
   python src/server.py
   ```

---

## Node.js Setup

1. Install Node.js dependencies:
   ```bash
   npm install
   ```

2. Run the Node.js MCP server:
   ```bash
   npm start
   ```

3. Optional: run the MCP development mode if your environment supports the MCP CLI:
   ```bash
   npm run dev
   ```

---

## Helper Script

Fetch issues from Jira directly with:

```bash
node fetch_issues.js
```

Fetch a single issue by key:

```bash
node fetch_issues.js KAN-1
```

---

## Tools

The MCP server exposes these tools:

- `get_issues`: Get issues from a Jira project
- `create_issue`: Create a new Jira issue
- `get_issue`: Get details of a specific issue

---

## Testing

Run the Node.js test suite:

```bash
npm test
```

The test suite includes:

- `tests/jiraclient.test.js`
- `tests/tools.test.js`
- `tests/integration.test.js`
- `tests/connectivity.test.js`
- `tests/diagnostic.test.js`

---

## Usage with MCP Clients

Both the Python and Node.js servers use stdio transport and can be connected to MCP-compatible clients like Claude Desktop or other MCP hosts.
