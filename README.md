# Jira MCP Server Workspaces

This repository contains two separate MCP server workspaces:

- `jira-python-mcp-server` — Python-based Jira MCP server
- `jira-node-mcp-server` — Node.js-based Jira MCP server

## Overview

Both workspaces use the same Jira environment variables and communicate with Jira through its REST API.

## Environment

Copy the shared environment example at the repository root to each workspace before running:

```bash
cp .env.example jira-python-mcp-server/.env
cp .env.example jira-node-mcp-server/.env
```

Then edit the generated `.env` files in each workspace.

## Open a workspace

### Python workspace

```bash
cd jira-python-mcp-server
```

### Node.js workspace

```bash
cd jira-node-mcp-server
```

## Documentation

- `jira-python-mcp-server/README.md` — Python workspace instructions
- `jira-node-mcp-server/README.md` — Node.js workspace instructions

## Notes

- Root-level `.env.example` remains available for both workspaces.
- Root `.gitignore` already covers Python and Node artifacts such as `node_modules/` and Python caches.
