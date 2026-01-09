import { execSync } from 'child_process';
import { GitError, NoStagedChangesError } from '../utils/errors';

export interface StagedDiff {
  diff: string;
  files: string[];
  stats: {
    additions: number;
    deletions: number;
  };
}

export function getStagedDiff(): StagedDiff {
  const execOptions = {
    encoding: 'utf-8' as const,
    maxBuffer: 50 * 1024 * 1024, // 50MB max buffer for large diffs
    stdio: 'pipe' as const
  };

  try {
    // Check if we're in a git repository
    execSync('git rev-parse --is-inside-work-tree', { stdio: 'pipe' });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : '';
    if (errorMsg.includes('not found') || errorMsg.includes('command not found')) {
      throw new GitError('Git is not installed or not in PATH');
    }
    throw new GitError('Not a git repository');
  }

  // Get the staged diff
  const diff = execSync('git diff --staged', execOptions);

  if (!diff.trim()) {
    throw new NoStagedChangesError();
  }

  // Get list of staged files
  const filesOutput = execSync('git diff --staged --name-only', execOptions);
  const files = filesOutput.trim().split('\n').filter(Boolean);

  // Get diff stats
  const statsOutput = execSync('git diff --staged --shortstat', execOptions);
  const stats = parseDiffStats(statsOutput);

  return { diff, files, stats };
}

function parseDiffStats(statsOutput: string): { additions: number; deletions: number } {
  const additions = parseInt(statsOutput.match(/(\d+) insertion/)?.[1] || '0', 10);
  const deletions = parseInt(statsOutput.match(/(\d+) deletion/)?.[1] || '0', 10);
  return { additions, deletions };
}
