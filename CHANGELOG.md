# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-09

### Added
- Initial release of git-review CLI
- AI-powered code review using Claude API (Anthropic)
- Support for reviewing staged git changes
- Pager output (like `man` pages) for easy navigation
- Multiple output options: console, file, or temp file
- Configuration via environment variable or TOML file
- Configurable Claude models and parameters
- Verbose mode with file statistics
- JSON output for CI/CD integration
- Path traversal protection
- Atomic file writes
- Diff size validation (configurable)
- PAGER validation against allowlist
- Security: API key stored with restrictive file permissions (0600)

### Security
- Protection against shell injection attacks
- Path traversal vulnerability prevention
- Atomic file writes to prevent corruption
- Secure API key storage with restrictive permissions
- Input validation for all user-supplied paths
- Maximum buffer size for git operations (50MB)
- Configurable diff size limit to prevent accidental large API calls

### Features
- Support for multiple Claude models (Sonnet, Opus, Haiku)
- Structured review output with severity levels (critical, warning, info)
- Actionable suggestions with line numbers
- Verdict system (approve, request-changes, comment)
- Cross-platform support (macOS, Linux, Windows)
- Automatic file opening with `--open` flag
- Color-coded terminal output
- Loading spinner during API calls
