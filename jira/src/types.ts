export interface BugTicketInput {
  scenarioName: string;
  expectedResult: string;
  actualResult: string;
  errorLogs: string;
  screenshotPath?: string;
  executionTimeMs: number;
  environment: string;
  linkedIssueKey?: string;
}

export interface CreatedIssue {
  id: string;
  key: string;
  self: string;
}
