import Anthropic from '@anthropic-ai/sdk';
import { Config } from './config';
import { StagedDiff } from './git';
import { ReviewResult } from '../types';

const SYSTEM_PROMPT = `You are a senior software engineer performing a code review. You are thorough, constructive, and focused on helping developers improve their code.

Your reviews should:
1. Identify bugs, logic errors, and potential runtime issues
2. Highlight security vulnerabilities and input validation concerns
3. Point out performance inefficiencies
4. Suggest improvements for readability and maintainability
5. Note missing error handling or edge cases
6. Recognize good patterns and practices when present

Be specific and actionable. For each issue, explain WHY it matters and provide a concrete fix when possible.

Output your review as JSON matching this structure:
{
  "summary": "Brief 1-2 sentence overview of the changes and overall assessment",
  "issues": [
    {
      "severity": "critical|warning|info",
      "file": "filename",
      "line": <optional line number>,
      "message": "Description of the issue",
      "suggestion": "Optional code fix or improvement"
    }
  ],
  "suggestions": ["General improvement suggestions not tied to specific lines"],
  "verdict": "approve|request-changes|comment"
}

Verdict meanings:
- approve: No blocking issues, code is ready to merge
- request-changes: Critical issues that must be addressed
- comment: Non-blocking feedback, approval at author's discretion`;

export async function reviewDiff(
  diff: StagedDiff,
  config: Config
): Promise<ReviewResult> {
  // Validate diff size before making API call
  const diffSize = diff.diff.length;
  const maxDiffSize = config.maxDiffSize || 200000; // ~200KB default, configurable

  if (diffSize > maxDiffSize) {
    throw new Error(
      `Diff is too large (${Math.round(diffSize / 1024)}KB). Maximum size is ${Math.round(maxDiffSize / 1024)}KB. ` +
      `Consider reviewing smaller changesets or adjust maxDiffSize in config.`
    );
  }

  // Load custom context if specified
  let customContext = '';
  if (config.contextFile) {
    try {
      const fs = require('fs');
      const path = require('path');
      const contextPath = path.isAbsolute(config.contextFile)
        ? config.contextFile
        : path.join(process.cwd(), config.contextFile);

      if (fs.existsSync(contextPath)) {
        customContext = fs.readFileSync(contextPath, 'utf-8');
      }
    } catch (error) {
      // Silently fail if context file can't be read
      console.warn(`Warning: Could not read context file: ${config.contextFile}`);
    }
  }

  const client = new Anthropic({ apiKey: config.apiKey });

  let userPrompt = `Please review the following staged git changes:`;

  if (customContext) {
    userPrompt = `${customContext}\n\n${userPrompt}`;
  }

  userPrompt += `

## Files Changed
${diff.files.map(f => `- ${f}`).join('\n')}

## Statistics
- Additions: ${diff.stats.additions} lines
- Deletions: ${diff.stats.deletions} lines

## Diff
\`\`\`diff
${diff.diff}
\`\`\`

Provide your code review in the JSON format specified.`;

  const response = await client.messages.create({
    model: config.model || 'claude-sonnet-4-5-20250929',
    max_tokens: config.maxTokens || 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  });

  // Extract text content from response
  const textContent = response.content.find(block => block.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('Unexpected response format from Claude API');
  }

  // Parse JSON from response (handle potential markdown code blocks)
  let jsonStr = textContent.text;

  // Try to extract JSON from markdown code block first
  const codeBlockMatch = textContent.text.match(/```json\n?([\s\S]*?)\n?```/);
  if (codeBlockMatch && codeBlockMatch[1]) {
    jsonStr = codeBlockMatch[1];
  } else {
    // Try to find raw JSON object
    const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      jsonStr = jsonMatch[0];
    }
  }

  // Attempt to parse JSON with error handling
  try {
    const result = JSON.parse(jsonStr) as ReviewResult;

    // Validate basic structure
    if (!result.summary || !result.verdict || !Array.isArray(result.issues)) {
      throw new Error('Invalid review structure: missing required fields');
    }

    return result;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Failed to parse review response as JSON: ${error.message}`);
    }
    throw error;
  }
}
