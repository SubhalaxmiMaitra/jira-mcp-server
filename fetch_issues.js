import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const base = process.env.JIRA_BASE_URL;
const auth = {
  username: process.env.JIRA_EMAIL,
  password: process.env.JIRA_API_TOKEN,
};

if (!base || !auth.username || !auth.password) {
  throw new Error('Missing Jira credentials');
}

const client = axios.create({
  baseURL: base,
  auth,
});

async function getIssue(issueKey) {
  const response = await client.get(`/rest/api/3/issue/${encodeURIComponent(issueKey)}`, {
    params: {
      fields: ['key', 'summary', 'status', 'assignee'],
    },
  });

  const issue = response.data;
  const summary = issue.fields?.summary || '<no summary>';
  const status = issue.fields?.status?.name || '<no status>';
  const assignee = issue.fields?.assignee?.displayName || 'Unassigned';
  console.log(`${issue.key} | ${summary} | ${status} | ${assignee}`);
}

async function main() {
  const issueKey = process.argv[2];
  if (issueKey) {
    await getIssue(issueKey);
    return;
  }

  const response = await client.post('/rest/api/3/search/jql', {
    jql: 'project = KAN order by created DESC',
    maxResults: 20,
    fields: ['key', 'summary', 'status', 'assignee'],
  });

  const issues = response.data.issues || [];
  if (!issues.length) {
    console.log('No issues returned');
    return;
  }

  for (const issue of issues) {
    const summary = issue.fields?.summary || '<no summary>';
    const status = issue.fields?.status?.name || '<no status>';
    const assignee = issue.fields?.assignee?.displayName || 'Unassigned';
    console.log(`${issue.key || issue.id} | ${summary} | ${status} | ${assignee}`);
  }
}

main().catch((error) => {
  console.error(error.response?.status || error.message, error.response?.data || '');
  process.exit(1);
});
