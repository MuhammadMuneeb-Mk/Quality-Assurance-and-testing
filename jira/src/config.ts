import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const jiraConfig = {
  baseUrl: required('JIRA_URL').replace(/\/+$/, ''),
  projectKey: required('JIRA_PROJECT_KEY'),
  username: required('JIRA_USERNAME'),
  apiToken: required('JIRA_API_TOKEN'),
};
