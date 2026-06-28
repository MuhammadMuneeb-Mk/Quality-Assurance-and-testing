import { jiraClient } from './client';
import { jiraConfig } from './config';
import { logger } from './logger';
import type { BugTicketInput, CreatedIssue } from './types';

function buildSummary(scenarioName: string): string {
  return `[AUTO][PLAYWRIGHT] Failed Scenario - ${scenarioName}`;
}

function buildDescription(input: BugTicketInput): Record<string, unknown> {
  const lines = [
    `Scenario Name: ${input.scenarioName}`,
    '',
    `Expected Result: ${input.expectedResult}`,
    `Actual Result: ${input.actualResult}`,
    '',
    'Error Logs:',
    input.errorLogs,
    '',
    `Screenshot Path: ${input.screenshotPath ?? 'N/A'}`,
    `Execution Time: ${input.executionTimeMs}ms`,
    `Environment: ${input.environment}`,
  ];

  return {
    type: 'doc',
    version: 1,
    content: lines.map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    })),
  };
}

async function resolveBugIssueTypeName(): Promise<string> {
  const issueTypes = await jiraClient.getIssueTypes();
  const bugType = issueTypes.find((t) => t.name.toLowerCase() === 'bug');
  if (bugType) return bugType.name;

  const taskType = issueTypes.find((t) => t.name.toLowerCase() === 'task');
  if (taskType) {
    logger.warn('No "Bug" issue type configured in Jira project; falling back to "Task"', {
      projectKey: jiraConfig.projectKey,
    });
    return taskType.name;
  }

  throw new Error('Neither "Bug" nor "Task" issue type is available in the Jira project');
}

async function findExistingBugTicket(scenarioName: string): Promise<string | undefined> {
  const summary = buildSummary(scenarioName);
  const jql = `project = ${jiraConfig.projectKey} AND summary ~ "${summary.replace(/"/g, '')}" AND statusCategory != Done ORDER BY created DESC`;
  const result = await jiraClient.search(jql);
  return result.issues[0]?.key;
}

export const jiraService = {
  async createBugTicket(input: BugTicketInput): Promise<CreatedIssue | { key: string; deduplicated: true }> {
    const existingKey = await findExistingBugTicket(input.scenarioName);
    if (existingKey) {
      logger.info('Duplicate bug ticket prevented; existing open ticket found', {
        scenario: input.scenarioName,
        existingKey,
      });
      return { key: existingKey, deduplicated: true };
    }

    const issueTypeName = await resolveBugIssueTypeName();

    const issue = await jiraClient.createIssue({
      project: { key: jiraConfig.projectKey },
      issuetype: { name: issueTypeName },
      summary: buildSummary(input.scenarioName),
      description: buildDescription(input),
    });

    logger.info('Created Jira bug ticket', { key: issue.key, scenario: input.scenarioName });

    if (input.screenshotPath) {
      try {
        await jiraClient.addAttachment(issue.key, input.screenshotPath);
      } catch (err) {
        logger.warn('Failed to attach screenshot to bug ticket', {
          key: issue.key,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    if (input.linkedIssueKey) {
      try {
        await jiraClient.linkIssues(issue.key, input.linkedIssueKey, 'Relates');
      } catch (err) {
        logger.warn('Failed to link bug ticket to story', {
          key: issue.key,
          linkedIssueKey: input.linkedIssueKey,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return issue;
  },

  async transitionToStatus(issueKey: string, statusName: string): Promise<void> {
    const transitions = await jiraClient.getTransitions(issueKey);
    const target = transitions.find((t) => t.name.toLowerCase() === statusName.toLowerCase());
    if (!target) {
      throw new Error(
        `No transition to status "${statusName}" available for ${issueKey}. Available: ${transitions
          .map((t) => t.name)
          .join(', ')}`,
      );
    }
    await jiraClient.transitionIssue(issueKey, target.id);
    logger.info('Transitioned Jira issue', { issueKey, statusName });
  },

  async markStoryDone(issueKey: string): Promise<void> {
    await this.transitionToStatus(issueKey, 'Done');
  },
};
