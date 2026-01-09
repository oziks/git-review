#!/usr/bin/env node

// Suppress punycode deprecation warning from dependencies
process.removeAllListeners('warning');
process.on('warning', (warning) => {
  if (warning.name === 'DeprecationWarning' && warning.message.includes('punycode')) {
    return;
  }
  console.warn(warning);
});

import { Command } from 'commander';
import { reviewCommand } from './commands/review';

const program = new Command();

program
  .name('git-review')
  .description('AI-powered code review for staged git changes using Claude')
  .version('1.0.0');

program
  .command('review', { isDefault: true })
  .description('Review staged changes')
  .option('-m, --model <model>', 'Claude model to use', 'claude-sonnet-4-5-20250929')
  .option('-v, --verbose', 'Show verbose output')
  .option('--no-spinner', 'Disable loading spinner')
  .option('--json', 'Output review as JSON')
  .option('-o, --output <file>', 'Save review to specified file')
  .option('--open', 'Save to temporary file and open it automatically')
  .option('-c, --context <file>', 'Path to custom context/rules file')
  .action(reviewCommand);

program.parse();
