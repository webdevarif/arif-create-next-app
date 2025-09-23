# GitHub Actions Workflows

This repository includes automated workflows for testing, publishing, and maintaining the npm package.

## Workflows Overview

### 1. 🧪 Test CLI (`test.yml`)
**Triggers:** Push to `main`/`live`, Pull Requests
**Purpose:** Validates CLI functionality and package structure

**What it does:**
- Tests CLI help and version commands
- Validates `package.json` structure
- Checks required files exist
- Verifies template files are present

### 2. 🚀 Auto Version Bump (`auto-version-bump.yml`)
**Triggers:** PR merged to `live` branch
**Purpose:** Automatically bumps version when PR is merged

**What it does:**
- Triggers when PR is merged to `live`
- Checks if version needs bumping
- Auto-bumps patch version if unchanged
- Commits version bump
- Comments on PR with results

### 3. 📦 Publish to npm (`publish.yml`)
**Triggers:** Push to `live`, Manual dispatch, After version bump
**Purpose:** Automatically publishes to npm when version changes

**What it does:**
- Compares current version with published version
- Only publishes if version changed
- Creates GitHub releases
- Comments on PRs about publish status

**Requirements:**
- `NPM_TOKEN` secret must be set in repository settings

### 4. 🔍 PR Check (`pr-check.yml`)
**Triggers:** Pull Requests to `live`/`production`
**Purpose:** Shows what will happen when PR is merged

**What it does:**
- Checks if PR will trigger npm publish
- Comments on PR with publish status
- Shows version comparison
- Provides guidance for version bumps

## Setup Instructions

### 1. Configure NPM Token

1. Go to [npmjs.com](https://www.npmjs.com) and create an access token
2. In your GitHub repository, go to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `NPM_TOKEN`
5. Value: Your npm access token
6. Click **Add secret**

### 2. Branch Configuration

The workflows are configured for `main` and `live` branches. If you use different branch names, update the workflow files:

```yaml
on:
  push:
    branches: [ your-main-branch, your-live-branch ]
```

### 3. Package Name

The workflows are configured for `@webdevarif/create-next-app`. If you change the package name, update:

- `publish.yml` line with `npm view @webdevarif/create-next-app version`
- `pr-check.yml` line with `npm view @webdevarif/create-next-app version`

## How It Works

### Automatic Version Bumping

When a PR is merged to `live`:

1. **Auto Version Bump workflow** triggers
2. **Checks version status:**
   - If version already changed → Skip bumping
   - If version unchanged → Auto-bump patch version
3. **Commits version bump** (if needed)
4. **Triggers publish workflow** automatically

### Version-Based Publishing

The workflows use smart version detection:

```bash
# Current version from package.json
CURRENT_VERSION=$(node -p "require('./package.json').version")

# Published version from npm
PUBLISHED_VERSION=$(npm view @webdevarif/create-next-app version)

# Only publish if different
if [ "$CURRENT_VERSION" != "$PUBLISHED_VERSION" ]; then
  npm publish
fi
```

### Workflow Triggers

| Action | Test | PR Check | Auto Bump | Publish |
|--------|------|----------|-----------|---------|
| Push to live/production | ✅ | ❌ | ❌ | ✅ |
| Pull Request | ✅ | ✅ | ❌ | ❌ |
| PR Merged to live | ❌ | ❌ | ✅ | ✅ |
| Manual dispatch | ❌ | ❌ | ❌ | ✅ |

### Version Bumping

**Automatic (Recommended):**
- PRs merged to `live` automatically bump patch version
- No manual action needed

**Manual (If needed):**
```bash
# Bug fixes
npm run bump:patch

# New features  
npm run bump:minor

# Breaking changes
npm run bump:major
```

## Workflow Files

- `.github/workflows/test.yml` - CLI testing and validation
- `.github/workflows/auto-version-bump.yml` - Automatic version bumping on PR merge
- `.github/workflows/publish.yml` - Automatic npm publishing
- `.github/workflows/pr-check.yml` - PR analysis and comments

## Troubleshooting

### Common Issues

1. **Publish fails with 401/403**
   - Check `NPM_TOKEN` secret is set correctly
   - Verify token has publish permissions

2. **Version not updating**
   - Ensure `package.json` version is updated
   - Check if version already exists on npm

3. **Workflows not running**
   - Verify branch names match workflow configuration
   - Check repository has Actions enabled

### Manual Publishing

If you need to publish manually:

```bash
npm login
npm publish
```

### Checking Workflow Status

1. Go to **Actions** tab in your repository
2. Click on the workflow run
3. Check individual job logs for details

## Security Notes

- Never commit npm tokens to code
- Use repository secrets for sensitive data
- Regularly rotate access tokens
- Review workflow permissions

## Customization

### Adding More Tests

Edit `.github/workflows/test.yml`:

```yaml
- name: Your Custom Test
  run: |
    echo "Running custom test..."
    # Your test commands here
```

### Changing Publish Conditions

Edit `.github/workflows/publish.yml`:

```yaml
- name: Custom Publish Check
  run: |
    # Add custom conditions
    if [ "$CUSTOM_CONDITION" = "true" ]; then
      echo "should-publish=true" >> $GITHUB_OUTPUT
    fi
```

### Modifying PR Comments

Edit `.github/workflows/pr-check.yml` to customize the comment format and content.
