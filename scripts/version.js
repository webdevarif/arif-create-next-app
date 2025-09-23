#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Get command line arguments
const args = process.argv.slice(2);
const command = args[0];

// Read package.json
const packagePath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

function getCurrentVersion() {
  return packageJson.version;
}

function getPublishedVersion() {
  try {
    const { execSync } = require('child_process');
    const result = execSync('npm view @webdevarif/create-next-app version', { encoding: 'utf8' });
    return result.trim();
  } catch (error) {
    return '0.0.0';
  }
}

function updateVersion(type) {
  const versionParts = packageJson.version.split('.').map(Number);
  
  switch (type) {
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
📦 Version Management Script

Usage: node scripts/version.js <command>

Commands:
  current     Show current version
  published   Show published version on npm
  check       Compare current vs published version
  patch       Bump patch version (1.0.0 → 1.0.1)
  minor       Bump minor version (1.0.0 → 1.1.0)
  major       Bump major version (1.0.0 → 2.0.0)
  help        Show this help message

Examples:
  node scripts/version.js current
  node scripts/version.js check
  node scripts/version.js patch
`);
}

// Main execution
switch (command) {
  case 'current':
    console.log(`Current version: ${getCurrentVersion()}`);
    break;
    
  case 'published':
    console.log(`Published version: ${getPublishedVersion()}`);
    break;
    
  case 'check':
    const current = getCurrentVersion();
    const published = getPublishedVersion();
    
    console.log(`Current version:  ${current}`);
    console.log(`Published version: ${published}`);
    
    if (current === published) {
      console.log('✅ Versions match - no publish needed');
    } else {
      console.log('🔄 Versions differ - publish will be triggered');
    }
    break;
    
  case 'patch':
  case 'minor':
  case 'major':
    const oldVersion = getCurrentVersion();
    const newVersion = updateVersion(command);
    console.log(`Version updated: ${oldVersion} → ${newVersion}`);
    console.log('💡 Run "git add package.json && git commit -m "bump: version to ' + newVersion + '" to commit the change');
    break;
    
  case 'help':
  case '--help':
  case '-h':
    showHelp();
    break;
    
  default:
    console.error('❌ Unknown command:', command);
    showHelp();
    process.exit(1);
}
