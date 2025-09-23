#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Get command line arguments
const args = process.argv.slice(2);
const type = args[0] || 'patch';

// Read package.json
const packagePath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

function bumpVersion(versionType) {
  const versionParts = packageJson.version.split('.').map(Number);
  
  switch (versionType) {
    case 'patch':
      versionParts[2]++;
      break;
    case 'minor':
      versionParts[1]++;
      versionParts[2] = 0;
      break;
    case 'major':
      versionParts[0]++;
      versionParts[1] = 0;
      versionParts[2] = 0;
      break;
    default:
      console.error('Invalid version type. Use: patch, minor, or major');
      process.exit(1);
  }
  
  const newVersion = versionParts.join('.');
  packageJson.version = newVersion;
  
  fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2) + '\n');
  return newVersion;
}

function showHelp() {
  console.log(`
📦 Manual Version Bump Script

Usage: node scripts/bump-version.js <type>

Types:
  patch     Bump patch version (1.0.0 → 1.0.1) [default]
  minor     Bump minor version (1.0.0 → 1.1.0)
  major     Bump major version (1.0.0 → 2.0.0)

Examples:
  node scripts/bump-version.js patch
  node scripts/bump-version.js minor
  node scripts/bump-version.js major

Note: This is for manual version bumping. 
PRs to 'live' branch will auto-bump patch version on merge.
`);
}

// Main execution
if (args.includes('--help') || args.includes('-h')) {
  showHelp();
  process.exit(0);
}

const oldVersion = packageJson.version;
const newVersion = bumpVersion(type);

console.log(`✅ Version bumped: ${oldVersion} → ${newVersion}`);
console.log('');
console.log('📋 Next steps:');
console.log('1. git add package.json');
console.log(`2. git commit -m "bump: version to ${newVersion}"`);
console.log('3. git push origin live');
console.log('');
console.log('🚀 GitHub Actions will automatically:');
console.log('- Publish to npm');
console.log('- Create GitHub release');
console.log('- Update package for users');
