# jira-python-mcp-server

Python implementation of the Jira MCP server.

## Setup

1. Change into the Python workspace:
   ```bash
   cd jira-python-mcp-server
   ```

2. Install dependencies:
   ```bash
   pip install -e .
   ```

3. Copy the environment example and configure your Jira credentials:
   ```bash
   cp ../.env.example .env
   ```

4. Edit `.env` with your Jira values.

## Run

```bash
python src/server.py
```

## Tools

- `get_issues`: Get issues from a Jira project
- `create_issue`: Create a new Jira issue
- `get_issue`: Get details of a specific issue

## Notes

- The Python workspace is self-contained inside `jira-python-mcp-server`.
- If you need to run tests, they are available under `jira-python-mcp-server/python/tests`.
