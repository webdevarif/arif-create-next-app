#!/usr/bin/env node

/**
 * Basic Usage Example for @webdevarif/create-next-app
 * 
 * This example shows how to use the CLI programmatically
 * or create a simple wrapper script.
 */

const { execSync } = require('child_process');
const path = require('path');

// Example 1: Create a basic project
function createBasicProject() {
  console.log('Creating a basic Next.js project...');
  
  try {
    execSync('npx @webdevarif/create-next-app basic-project', {
      stdio: 'inherit',
      cwd: process.cwd()
    });
    console.log('✅ Basic project created successfully!');
  } catch (error) {
    console.error('❌ Error creating basic project:', error.message);
  }
}

// Example 2: Create a full-featured project
function createFullProject() {
  console.log('Creating a full-featured Next.js project...');
  
  try {
    execSync('npx @webdevarif/create-next-app full-project', {
      stdio: 'inherit',
      cwd: process.cwd()
    });
    console.log('✅ Full project created successfully!');
  } catch (error) {
    console.error('❌ Error creating full project:', error.message);
  }
}

// Example 3: Create project with specific features
function createCustomProject() {
  console.log('Creating a custom Next.js project...');
  
  const projectName = 'custom-project';
  const features = {
    auth: true,
    database: true,
    i18n: false,
    animations: true,
    dataFetching: 'swr',
    stateManagement: true,
    loading: true,
    tailwind: true,
    shadcn: true
  };
  
  console.log('Features to include:', features);
  console.log('Note: You\'ll need to select these features interactively');
  
  try {
    execSync(`npx @webdevarif/create-next-app ${projectName}`, {
      stdio: 'inherit',
      cwd: process.cwd()
    });
    console.log('✅ Custom project created successfully!');
  } catch (error) {
    console.error('❌ Error creating custom project:', error.message);
  }
}

// Example 4: Check if CLI is available
function checkCLIAvailability() {
  console.log('Checking CLI availability...');
  
  try {
    execSync('npx @webdevarif/create-next-app --version', {
      stdio: 'pipe',
      cwd: process.cwd()
    });
    console.log('✅ CLI is available');
  } catch (error) {
    console.log('ℹ️  CLI will be downloaded when first used');
  }
}

// Example 5: List available features
function listFeatures() {
  console.log('Available features in @webdevarif/create-next-app:');
  console.log('');
  console.log('🔐 Authentication:');
  console.log('  - NextAuth.js with credentials');
  console.log('  - Google OAuth integration');
  console.log('  - Protected routes');
  console.log('');
  console.log('🗄️  Database:');
  console.log('  - Prisma ORM');
  console.log('  - MySQL support');
  console.log('  - User schema');
  console.log('');
  console.log('🌍 Internationalization:');
  console.log('  - next-intl');
  console.log('  - English and Bengali support');
  console.log('  - Language switcher');
  console.log('');
  console.log('🎨 Animations:');
  console.log('  - GSAP with ScrollTrigger');
  console.log('  - Lenis smooth scrolling');
  console.log('  - Custom animation components');
  console.log('');
  console.log('📡 Data Fetching:');
  console.log('  - SWR for modern data fetching');
  console.log('  - Axios for HTTP requests');
  console.log('');
  console.log('🏪 State Management:');
  console.log('  - Redux Toolkit');
  console.log('  - Global state management');
  console.log('');
  console.log('⏳ Loading Indicators:');
  console.log('  - NProgress');
  console.log('  - Page loading indicators');
  console.log('');
  console.log('🎨 UI Components:');
  console.log('  - Tailwind CSS');
  console.log('  - Shadcn UI components');
  console.log('  - Dark/light theme support');
}

// Main execution
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'basic':
      createBasicProject();
      break;
    case 'full':
      createFullProject();
      break;
    case 'custom':
      createCustomProject();
      break;
    case 'check':
      checkCLIAvailability();
      break;
    case 'features':
      listFeatures();
      break;
    default:
      console.log('Usage: node basic-usage.js [command]');
      console.log('');
      console.log('Commands:');
      console.log('  basic    - Create a basic project');
      console.log('  full     - Create a full-featured project');
      console.log('  custom   - Create a custom project');
      console.log('  check    - Check CLI availability');
      console.log('  features - List available features');
      console.log('');
      console.log('Examples:');
      console.log('  node basic-usage.js basic');
      console.log('  node basic-usage.js features');
  }
}

module.exports = {
  createBasicProject,
  createFullProject,
  createCustomProject,
  checkCLIAvailability,
  listFeatures
};
