# Publishing Guide for git-review

This document outlines the steps to publish `git-review` to npm.

## Pre-publication Checklist

### 1. Update Package Information

Before publishing, make sure to update these fields in `package.json`:

```json
{
  "author": "Your Name <your.email@example.com>",
  "repository": {
    "url": "git+https://github.com/your-username/git-review.git"
  },
  "bugs": {
    "url": "https://github.com/your-username/git-review/issues"
  },
  "homepage": "https://github.com/your-username/git-review#readme"
}
```

### 2. Check Package Name Availability

```bash
npm search git-review
```

If the name is taken, consider alternatives:
- `@your-username/git-review` (scoped package)
- `git-code-review`
- `git-ai-review`
- `claude-git-review`

Update the `name` field in `package.json` if needed.

### 3. Version Management

Follow [Semantic Versioning](https://semver.org/):
- **Major** (1.0.0): Breaking changes
- **Minor** (0.1.0): New features, backward compatible
- **Patch** (0.0.1): Bug fixes

Update version:
```bash
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0
```

### 4. Test the Package Locally

```bash
# Build the project
npm run build

# Test the package contents
npm pack --dry-run

# Install locally to test
npm link

# Test in another directory
cd /tmp
git-review --help
```

## Publishing Steps

### First-time Setup

1. **Create npm account** (if you don't have one):
   ```bash
   npm adduser
   ```
   Or sign up at https://www.npmjs.com/signup

2. **Login to npm**:
   ```bash
   npm login
   ```

### Publish to npm

1. **Ensure you're on the main branch** and everything is committed:
   ```bash
   git status
   git log -1
   ```

2. **Run final build**:
   ```bash
   npm run build
   ```

3. **Publish** (the `prepublishOnly` script will run automatically):
   ```bash
   npm publish
   ```

   For scoped packages (e.g., `@username/git-review`):
   ```bash
   npm publish --access public
   ```

4. **Verify publication**:
   ```bash
   npm view git-review
   ```

5. **Tag the release in Git**:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

## Post-publication

### 1. Test Installation

```bash
# In a fresh directory
npm install -g git-review
git-review --version
```

### 2. Create GitHub Release

1. Go to https://github.com/your-username/git-review/releases
2. Click "Create a new release"
3. Select the tag you just created (v1.0.0)
4. Copy content from CHANGELOG.md
5. Publish the release

### 3. Update Documentation

- Add npm badge to README.md:
  ```markdown
  [![npm version](https://badge.fury.io/js/git-review.svg)](https://badge.fury.io/js/git-review)
  [![npm downloads](https://img.shields.io/npm/dm/git-review.svg)](https://www.npmjs.com/package/git-review)
  ```

## Publishing Updates

For subsequent releases:

1. Make your changes
2. Update CHANGELOG.md with new version
3. Run tests and build
4. Update version: `npm version [patch|minor|major]`
5. Publish: `npm publish`
6. Push tags: `git push --follow-tags`
7. Create GitHub release

## Unpublishing (Emergency Only)

⚠️ **Warning**: You can only unpublish within 72 hours of publishing, and it's generally discouraged.

```bash
npm unpublish git-review@1.0.0
```

For unpublishing all versions (use with extreme caution):
```bash
npm unpublish git-review --force
```

## Troubleshooting

### "Package name already exists"
- Use a scoped package: `@your-username/git-review`
- Choose a different name

### "You must be logged in to publish"
```bash
npm login
```

### "You do not have permission to publish"
- Make sure you're the owner or have been added as a maintainer
- Check `publishConfig.access` in package.json for scoped packages

### "prepublishOnly script failed"
- Fix TypeScript compilation errors
- Run `npm run build` manually to see errors

## Security

- Never commit your `.npmrc` file with authentication tokens
- Use 2FA on your npm account: https://www.npmjs.com/settings/[username]/tfa
- Review what files are included: `npm pack --dry-run`

## Resources

- [npm Publishing Guide](https://docs.npmjs.com/cli/v8/commands/npm-publish)
- [Semantic Versioning](https://semver.org/)
- [npm Package Name Guidelines](https://docs.npmjs.com/cli/v8/configuring-npm/package-json#name)
