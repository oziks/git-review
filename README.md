# git-review

CLI tool powered by Claude AI that performs intelligent code reviews on your staged git changes.

## Installation

### Local Development
```bash
# Clone and install
cd git-review
npm install

# Build
npm run build

# Link globally
npm link
```

### From npm (when published)
```bash
npm install -g git-review
```

## Configuration

You need an Anthropic API key to use this tool. Configure it using either:

### Option 1: Environment Variable (Recommended)
```bash
export ANTHROPIC_API_KEY="sk-ant-..."
```

### Option 2: Config File
Create `~/.git-review/config.toml`:
```toml
apiKey = "sk-ant-..."
model = "claude-sonnet-4-5-20250929"
maxTokens = 4096
```

See [config.example.toml](config.example.toml) for a complete configuration example with all available options and model choices.

## Usage

### Basic Usage
```bash
# Stage your changes
git add .

# Review them (opens in a pager like 'less')
git-review
```

By default, the review is displayed in a pager (like `man` pages) for easy navigation. Use arrow keys, Page Up/Down, or `q` to quit.

### Options
```bash
# Use a specific model
git-review --model claude-sonnet-4-5-20250929

# Verbose output (show file stats)
git-review --verbose

# JSON output (for scripting)
git-review --json

# Save to a specific file
git-review -o review.md
git-review --output /path/to/review.txt

# Save to temp file and open in default editor
git-review --open

# Use custom context/rules file
git-review --context .claudecontext
git-review -c path/to/rules.md

# Disable spinner
git-review --no-spinner
```

## Example Output

```
=== Code Review ===

Summary
The changes add proper error handling and improve type safety across the authentication module.

Verdict: ✓ APPROVED

Issues

⚠ src/auth.ts:42
  Missing null check before accessing user.email
  → Add: if (!user?.email) throw new Error('Email required')

ℹ src/utils.ts:15
  Consider using async/await instead of Promise chains for better readability

General Suggestions
  • Add unit tests for the new error handling logic
  • Consider extracting the validation logic into a separate module
```

## Custom Context Files

You can provide project-specific rules and context to customize reviews for your codebase:

### Via CLI
```bash
git-review --context .claudecontext
```

### Via Config File
Add to `~/.git-review/config.toml`:
```toml
contextFile = ".claudecontext"
```

### Example Context File

See [.claudecontext.example](.claudecontext.example) for a complete example. A context file might include:

```markdown
# Project Rules

- Use TypeScript strict mode
- Prefer functional programming patterns
- All API endpoints must have rate limiting
- Test coverage must be above 80%

## Security Requirements

- Never store secrets in code
- Always validate user input
- Use parameterized queries
```

The context is prepended to the review prompt, allowing Claude to apply your specific guidelines.

## How It Works

1. Extracts staged changes using `git diff --staged`
2. Loads custom context if specified (via `--context` flag or config file)
3. Sends the diff to Claude API with context about changed files and custom rules
4. Receives structured review with:
   - Summary of changes
   - Issues categorized by severity (critical, warning, info)
   - General suggestions
   - Verdict (approve, request-changes, comment)
5. Displays formatted output in your terminal

## Features

- **Smart Reviews**: Claude analyzes your code for bugs, security issues, performance problems, and maintainability
- **Actionable Feedback**: Each issue includes specific suggestions for fixes
- **Staged-Only**: Only reviews what you've staged, not your entire working directory
- **Custom Context**: Add project-specific rules and guidelines via context files
- **JSON Output**: Use `--json` for integration with CI/CD pipelines
- **Configurable**: Choose different Claude models and customize settings

## Requirements

- Node.js >= 18.0.0
- Git repository
- Anthropic API key

## License

MIT
