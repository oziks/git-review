import chalk from 'chalk';

export class GitReviewError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GitReviewError';
  }
}

export class GitError extends GitReviewError {
  constructor(message: string) {
    super(message);
    this.name = 'GitError';
  }
}

export class NoStagedChangesError extends GitReviewError {
  constructor() {
    super('No staged changes found. Stage your changes with `git add` first.');
    this.name = 'NoStagedChangesError';
  }
}

export class ConfigError extends GitReviewError {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

export class APIError extends GitReviewError {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = 'APIError';
  }
}

export function handleError(error: unknown): void {
  if (error instanceof GitReviewError) {
    console.error(chalk.red('Error:'), error.message);
  } else if (error instanceof Error) {
    console.error(chalk.red('Unexpected error:'), error.message);
    if (process.env.DEBUG) {
      console.error(error.stack);
    }
  } else {
    console.error(chalk.red('An unknown error occurred'));
  }
  process.exit(1);
}
