import fs from 'fs';
import path from 'path';
import { jiraConfig } from './config';
import { logger } from './logger';

function authHeader(): string {
  const token = Buffer.from(`${jiraConfig.username}:${jiraConfig.apiToken}`).toString('base64');
  return `Basic ${token}`;
}

async function request<T>(
  endpoint: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const url = `${jiraConfig.baseUrl}/rest/api/3${endpoint}`;
  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: authHeader(),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    logger.error('Jira API request failed', { url, status: res.status, body: text });
    throw new Error(`Jira API request to ${endpoint} failed with status ${res.status}: ${text}`);
  }

  const text = await res.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export const jiraClient = {
  async search(jql: string): Promise<{ issues: { key: string; fields: Record<string, unknown> }[] }> {
    return request('/search/jql', {
      method: 'POST',
      body: { jql, maxResults: 5, fields: ['summary', 'status'] },
    });
  },

  async getIssueTypes(): Promise<{ id: string; name: string }[]> {
    const data = await request<{ projects: { issuetypes: { id: string; name: string }[] }[] }>(
      `/issue/createmeta?projectKeys=${jiraConfig.projectKey}`,
    );
    return data.projects[0]?.issuetypes ?? [];
  },

  async createIssue(fields: Record<string, unknown>): Promise<{ id: string; key: string; self: string }> {
    return request('/issue', { method: 'POST', body: { fields } });
  },

  async addAttachment(issueKey: string, filePath: string): Promise<void> {
    const url = `${jiraConfig.baseUrl}/rest/api/3/issue/${issueKey}/attachments`;
    const fileBuffer = fs.readFileSync(filePath);
    const form = new FormData();
    form.append('file', new Blob([fileBuffer]), path.basename(filePath));

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: authHeader(),
        Accept: 'application/json',
        'X-Atlassian-Token': 'no-check',
      },
      body: form,
    });

    if (!res.ok) {
      const text = await res.text();
      logger.error('Jira attachment upload failed', { issueKey, status: res.status, body: text });
      throw new Error(`Failed to attach screenshot to ${issueKey}: ${res.status} ${text}`);
    }
  },

  async linkIssues(inwardKey: string, outwardKey: string, linkType = 'Relates'): Promise<void> {
    await request('/issueLink', {
      method: 'POST',
      body: {
        type: { name: linkType },
        inwardIssue: { key: inwardKey },
        outwardIssue: { key: outwardKey },
      },
    });
  },

  async getTransitions(issueKey: string): Promise<{ id: string; name: string }[]> {
    const data = await request<{ transitions: { id: string; name: string }[] }>(
      `/issue/${issueKey}/transitions`,
    );
    return data.transitions;
  },

  async transitionIssue(issueKey: string, transitionId: string): Promise<void> {
    await request(`/issue/${issueKey}/transitions`, {
      method: 'POST',
      body: { transition: { id: transitionId } },
    });
  },
};
