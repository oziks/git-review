import ora from 'ora';
import chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { execFileSync, spawnSync } from 'child_process';
import { getStagedDiff } from '../services/git';
import { loadConfig } from '../services/config';
import { reviewDiff } from '../services/claude';
import { formatReview, formatStats } from '../utils/output';
import { handleError } from '../utils/errors';

interface ReviewOptions {
  model?: string;
  verbose?: boolean;
  spinner?: boolean;
  json?: boolean;
  output?: string;
  open?: boolean;
  context?: string;
}

function usePager(content: string): void {
  // Check if stdout is a TTY (terminal), if not, just print
  if (!process.stdout.isTTY) {
    console.log(content);
    return;
  }

  // Allowlist of safe pagers to prevent command injection
  const allowedPagers = ['less', 'more', 'most', 'bat', 'cat'];
  let pager = process.env.PAGER || 'less';

  // Validate pager against allowlist (check basename only)
  const pagerBasename = path.basename(pager);
  if (!allowedPagers.includes(pagerBasename)) {
    console.warn(chalk.yellow(`Warning: PAGER '${pager}' not in allowlist, falling back to 'less'`));
    pager = 'less';
  }

  const pagerArgs: string[] = [];

  // If using less, add useful flags
  if (pager === 'less' || pager.endsWith('/less')) {
    pagerArgs.push(
      '-R',     // Allow ANSI colors
      '-F',     // Quit if content fits on one screen
      '-X',     // Don't clear screen on exit
      '-S',     // Chop long lines instead of wrapping
    );
  }

  try {
    const result = spawnSync(pager, pagerArgs, {
      input: content,
      stdio: ['pipe', 'inherit', 'inherit'],
      encoding: 'utf-8',
    });

    // If pager fails, fall back to console.log
    if (result.error) {
      console.log(content);
    }
  } catch (error) {
    // Fallback to regular output if pager fails
    console.log(content);
  }
}

export async function reviewCommand(options: ReviewOptions): Promise<void> {
  try {
    // Load configuration
    const config = loadConfig();

    if (options.model) {
      config.model = options.model;
    }

    if (options.context) {
      config.contextFile = options.context;
    }

    // Get staged diff
    const diff = getStagedDiff();

    if (options.verbose) {
      console.log(formatStats(diff.files, diff.stats.additions, diff.stats.deletions));
    }

    // Show spinner during API call
    const spinner = options.spinner !== false
      ? ora('Analyzing changes with Claude...').start()
      : null;

    try {
      const review = await reviewDiff(diff, config);

      spinner?.stop();

      const output = options.json
        ? JSON.stringify(review, null, 2)
        : formatReview(review);

      // Handle output destination
      if (options.output) {
        // Validate and sanitize output path to prevent path traversal
        const safePath = path.resolve(path.normalize(options.output));
        const cwd = process.cwd();

        // Allow writes to current directory and temp directory only
        const isSafe = safePath.startsWith(cwd) || safePath.startsWith(os.tmpdir());

        if (!isSafe) {
          throw new Error(
            `Invalid output path: ${options.output}. ` +
            `Output files must be in the current directory or system temp directory.`
          );
        }

        // Save to specified file with atomic write
        try {
          const tempPath = safePath + '.tmp';
          fs.writeFileSync(tempPath, output, 'utf-8');
          fs.renameSync(tempPath, safePath);
          console.log(chalk.green('✓') + ` Review saved to: ${chalk.cyan(safePath)}`);
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          throw new Error(`Failed to write to ${safePath}: ${errorMsg}`);
        }
      } else if (options.open) {
        // Save to temp file and open
        const timestamp = new Date().toISOString().replaceAll(/[:.]/g, '-');
        const repoName = path.basename(process.cwd());
        const outputFile = path.join(os.tmpdir(), `git-review-${repoName}-${timestamp}-${process.pid}.md`);
        fs.writeFileSync(outputFile, output, 'utf-8');
        console.log(chalk.green('✓') + ` Review saved to: ${chalk.cyan(outputFile)}`);

        try {
          // Use execFileSync to avoid shell injection vulnerabilities
          let openCommand: string;
          if (process.platform === 'darwin') {
            openCommand = 'open';
          } else if (process.platform === 'win32') {
            openCommand = 'cmd';
            execFileSync(openCommand, ['/c', 'start', '', outputFile], { stdio: 'ignore' });
            console.log(chalk.dim('Opening file...'));
            return;
          } else {
            openCommand = 'xdg-open';
          }
          execFileSync(openCommand, [outputFile], { stdio: 'ignore' });
          console.log(chalk.dim('Opening file...'));
        } catch (error) {
          console.log(chalk.yellow('Could not open file automatically. Please open it manually.'));
        }
      } else {
        // Use pager for output (like man pages)
        usePager(output);
      }

    } catch (error) {
      spinner?.fail('Review failed');
      throw error;
    }

  } catch (error) {
    handleError(error);
  }
}
