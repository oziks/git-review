import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import TOML from '@iarna/toml';
import { ConfigError } from '../utils/errors';

export interface Config {
  apiKey: string;
  model?: string;
  maxTokens?: number;
  maxDiffSize?: number;
  contextFile?: string;
}

const CONFIG_DIR = path.join(os.homedir(), '.git-review');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.toml');

export function loadConfig(): Config {
  // Priority 1: Environment variable
  const envApiKey = process.env.ANTHROPIC_API_KEY;

  // Priority 2: Config file
  let fileConfig: Partial<Config> = {};

  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const content = fs.readFileSync(CONFIG_FILE, 'utf-8');
      fileConfig = TOML.parse(content) as Partial<Config>;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      throw new ConfigError(`Failed to parse config file ${CONFIG_FILE}: ${errorMsg}`);
    }
  }

  const apiKey = envApiKey || fileConfig.apiKey;

  if (!apiKey) {
    throw new ConfigError(
      'API key not found. Set ANTHROPIC_API_KEY environment variable or add it to ~/.git-review/config.toml'
    );
  }

  return {
    apiKey,
    model: fileConfig.model || 'claude-sonnet-4-5-20250929',
    maxTokens: fileConfig.maxTokens || 4096,
    maxDiffSize: fileConfig.maxDiffSize || 200000, // ~200KB default
    contextFile: fileConfig.contextFile,
  };
}

export function initConfig(apiKey: string): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true, mode: 0o700 });
  }

  const config = {
    apiKey,
    model: 'claude-sonnet-4-5-20250929',
    maxTokens: 4096,
  };

  // Write with restrictive permissions (0600 = owner read/write only)
  fs.writeFileSync(CONFIG_FILE, TOML.stringify(config), { mode: 0o600 });
}
