import chalk from 'chalk';
import { ReviewResult, ReviewIssue } from '../types';

export function formatReview(review: ReviewResult): string {
  const lines: string[] = [];

  // Header
  lines.push('');
  lines.push(chalk.bold.cyan('=== Code Review ==='));
  lines.push('');

  // Summary
  lines.push(chalk.bold('Summary'));
  lines.push(review.summary);
  lines.push('');

  // Verdict
  const verdictColors = {
    'approve': chalk.green.bold('✓ APPROVED'),
    'request-changes': chalk.red.bold('✗ CHANGES REQUESTED'),
    'comment': chalk.yellow.bold('💬 COMMENTS'),
  };
  lines.push(`Verdict: ${verdictColors[review.verdict]}`);
  lines.push('');

  // Issues
  if (review.issues.length > 0) {
    lines.push(chalk.bold('Issues'));
    lines.push('');

    for (const issue of review.issues) {
      lines.push(formatIssue(issue));
      lines.push('');
    }
  }

  // Suggestions
  if (review.suggestions.length > 0) {
    lines.push(chalk.bold('General Suggestions'));
    for (const suggestion of review.suggestions) {
      lines.push(`  ${chalk.dim('•')} ${suggestion}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function formatIssue(issue: ReviewIssue): string {
  const severityIcons = {
    critical: chalk.red('✖'),
    warning: chalk.yellow('⚠'),
    info: chalk.blue('ℹ'),
  };

  const location = issue.line
    ? `${issue.file}:${issue.line}`
    : issue.file;

  const lines = [
    `${severityIcons[issue.severity]} ${chalk.dim(location)}`,
    `  ${issue.message}`,
  ];

  if (issue.suggestion) {
    lines.push(`  ${chalk.green('→')} ${issue.suggestion}`);
  }

  return lines.join('\n');
}

export function formatStats(files: string[], additions: number, deletions: number): string {
  return [
    chalk.dim(`Reviewing ${files.length} file(s)`),
    chalk.green(`+${additions}`) + ' ' + chalk.red(`-${deletions}`),
  ].join(' | ');
}
