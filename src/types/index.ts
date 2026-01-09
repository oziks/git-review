export interface ReviewResult {
  summary: string;
  issues: ReviewIssue[];
  suggestions: string[];
  verdict: 'approve' | 'request-changes' | 'comment';
}

export interface ReviewIssue {
  severity: 'critical' | 'warning' | 'info';
  file: string;
  line?: number;
  message: string;
  suggestion?: string;
}
