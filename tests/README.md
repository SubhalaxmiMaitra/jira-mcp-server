# MCP Server Tests

This directory contains comprehensive tests for the Node.js Jira MCP Server.

## Running Tests

```bash
npm test
```

Or run specific test files:

```bash
node --test tests/jiraclient.test.js
node --test tests/tools.test.js
node --test tests/integration.test.js
```

## Test Files

### 1. `jiraclient.test.js`
Tests the JiraClient class functionality with mocked API responses.

**Tests:**
- JiraClient initialization with authentication
- Getting issues from a Jira project
- Respecting max_results parameter
- Fetching individual issue details
- Verifying required fields in issue data
- Handling base URL trailing slashes

**Coverage:**
- Authentication setup
- HTTP request handling
- Data parsing and transformation
- Edge cases (missing fields, max results)

### 2. `tools.test.js`
Tests the MCP tool definitions and response handlers.

**Tests:**
- Tool definition validation
- Tool schema correctness
- Required parameters validation
- Tool descriptions completeness
- Response format validation
- Error response handling

**Coverage:**
- All 3 tools (get_issues, create_issue, get_issue)
- Input/output schema validation
- Handler response formats
- Error handling patterns

### 3. `integration.test.js`
Integration tests for the overall server setup and data transformations.

**Tests:**
- Environment variable configuration
- Server configuration validation
- Tool response format validation
- Request handling for all operations
- Data transformation for issues
- Handling missing/null fields
- Issue description parsing

**Coverage:**
- End-to-end data flow
- Configuration validation
- Error scenarios
- Data normalization

## Test Results

All 29 tests pass successfully:
- 12 JiraClient tests
- 16 Tool definition tests
- 11 Integration tests

## Adding New Tests

When adding new tools or modifying existing functionality:

1. Add unit tests to the relevant test file
2. Update integration tests if server behavior changes
3. Run `npm test` to ensure all tests pass
4. Keep test coverage above 80%

## Test Dependencies

Tests use Node.js built-in testing capabilities:
- `node:test` - Testing framework
- `node:assert` - Assertion library

No external testing frameworks required!
