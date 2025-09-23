#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const prompts = require('prompts');

// Check for help flags
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(chalk.blue.bold('\n@webdevarif/create-next-app\n'));
  console.log(chalk.gray('A powerful CLI to scaffold Next.js projects with customizable features.\n'));
  console.log(chalk.yellow('Usage:'));
  console.log('  npx @webdevarif/create-next-app <project-name>');
  console.log('  npx @webdevarif/create-next-app my-awesome-project\n');
  console.log(chalk.yellow('Options:'));
  console.log('  --help, -h     Show this help message');
  console.log('  --version, -v  Show version number\n');
  console.log(chalk.yellow('Features:'));
  console.log('  • Next.js 14 with TypeScript');
  console.log('  • Authentication (NextAuth.js)');
  console.log('  • Database (Prisma + MySQL)');
  console.log('  • Internationalization (next-intl)');
  console.log('  • Animations (GSAP + Lenis)');
  console.log('  • Data Fetching (SWR + Axios)');
  console.log('  • State Management (Redux Toolkit)');
  console.log('  • Loading Indicators (NProgress)');
  console.log('  • UI Components (Tailwind + Shadcn)');
  console.log('  • Theme Support (next-themes)');
  console.log('  • Toast Notifications (Sonner)\n');
  console.log(chalk.gray('For more information, visit: https://github.com/webdevarif/arif-create-next-app'));
  process.exit(0);
}

// Check for version flags
if (process.argv.includes('--version') || process.argv.includes('-v')) {
  const packageJson = require('../package.json');
  console.log(packageJson.version);
  process.exit(0);
}

async function main() {
  console.log(chalk.blue.bold('\n🚀 Welcome to arif-create-next-app!\n'));
  console.log(chalk.gray('I\'ll help you create a Next.js project with the features you need.\n'));

  // Get project name from command line arguments or prompt
  let projectName = process.argv[2];
  
  if (!projectName) {
    const response = await prompts({
      type: 'text',
      name: 'projectName',
      message: 'What is your project name?',
      validate: (value) => {
        if (!value) return 'Project name is required';
        if (!/^[a-zA-Z0-9-_]+$/.test(value)) {
          return 'Project name can only contain letters, numbers, hyphens, and underscores';
        }
        return true;
      }
    });
    
    if (!response.projectName) {
      console.log(chalk.red('❌ Project name is required'));
      process.exit(1);
    }
    
    projectName = response.projectName;
  }

  // Validate project name
  if (!/^[a-zA-Z0-9-_]+$/.test(projectName)) {
    console.log(chalk.red('❌ Project name can only contain letters, numbers, hyphens, and underscores'));
    process.exit(1);
  }

  const projectPath = path.resolve(process.cwd(), projectName);

  // Check if directory already exists
  if (fs.existsSync(projectPath)) {
    console.log(chalk.red(`❌ Directory "${projectName}" already exists`));
    process.exit(1);
  }

  // Check disk space before creating project
  try {
    const freeSpace = require('os').freemem();
    const freeSpaceGB = freeSpace / (1024 * 1024 * 1024);
    
    if (freeSpaceGB < 1) {
      console.log(chalk.red('❌ Insufficient disk space!'));
      console.log(chalk.yellow(`💡 Available space: ${freeSpaceGB.toFixed(2)}GB`));
      console.log(chalk.yellow('💡 You need at least 1-2GB of free space for a Next.js project.'));
      console.log(chalk.yellow('💡 Please free up some space and try again.'));
      process.exit(1);
    }
  } catch (error) {
    // If we can't check disk space, continue anyway
    console.log(chalk.yellow('⚠️  Could not check disk space, continuing...'));
  }

  // Feature selection
  console.log(chalk.blue('\n🔧 Let\'s configure your project features:\n'));

  const features = await prompts([
    {
      type: 'confirm',
      name: 'authentication',
      message: 'Do you want authentication? (NextAuth.js + custom context/hooks)',
      initial: true
    },
    {
      type: 'confirm',
      name: 'database',
      message: 'Do you want a database? (Prisma with MySQL)',
      initial: true
    },
    {
      type: 'confirm',
      name: 'internationalization',
      message: 'Do you want internationalization? (next-intl)',
      initial: true
    },
    {
      type: 'confirm',
      name: 'animations',
      message: 'Do you want animations? (GSAP + Lenis smooth scroll)',
      initial: true
    },
    {
      type: 'select',
      name: 'dataFetching',
      message: 'Which data fetching library do you prefer?',
      choices: [
        { title: 'SWR', value: 'swr' },
        { title: 'Axios', value: 'axios' },
        { title: 'Both SWR and Axios', value: 'both' },
        { title: 'None', value: 'none' }
      ],
      initial: 0
    },
    {
      type: 'confirm',
      name: 'stateManagement',
      message: 'Do you want state management? (Redux Toolkit)',
      initial: true
    },
    {
      type: 'confirm',
      name: 'loadingIndicators',
      message: 'Do you want loading indicators? (nprogress)',
      initial: true
    },
    {
      type: 'confirm',
      name: 'tailwind',
      message: 'Do you want Tailwind CSS?',
      initial: true
    },
    {
      type: (prev) => prev ? 'confirm' : null,
      name: 'shadcn',
      message: 'Do you want Shadcn UI components? (requires Tailwind CSS)',
      initial: true
    }
  ]);

  // Note: Authentication can work without database (using mock data)
  if (features.authentication && !features.database) {
    console.log(chalk.blue('ℹ️  Note: Authentication will use mock data without database.'));
  }

  try {
    console.log(chalk.yellow(`\n📁 Creating project directory...`));
    fs.mkdirSync(projectPath, { recursive: true });

    console.log(chalk.yellow(`📥 Generating project files...`));
    
    // Generate project based on selected features
    await generateProject(projectPath, projectName, features);

    console.log(chalk.yellow(`📦 Installing dependencies...`));
    
    // Change to project directory and install dependencies
    process.chdir(projectPath);

    // Install dependencies with better error handling
    try {
      // Add a small delay to help with Windows file system locks
      await new Promise(resolve => setTimeout(resolve, 1000));
      execSync('npm install', { stdio: 'inherit' });
    } catch (error) {
      console.error(chalk.red('  ❌ Error installing dependencies:'), error.message);
      
      // Check for specific error types
      if (error.message.includes('ENOSPC') || error.message.includes('no space left on device')) {
        console.log(chalk.red('  💾 Disk space issue detected!'));
        console.log(chalk.yellow('  💡 Your disk is full. Please free up some space and try again.'));
        console.log(chalk.yellow('  💡 You need at least 1-2GB of free space for a Next.js project.'));
        console.log(chalk.blue('  ℹ️  Project structure created, but dependencies could not be installed.'));
      } else if (error.message.includes('EPERM') || error.message.includes('EBUSY')) {
        console.log(chalk.yellow('  💡 This might be due to file system locks on Windows.'));
        console.log(chalk.yellow('  💡 Try running the CLI again or manually run "npm install" in the project directory.'));
        console.log(chalk.blue('  ℹ️  Project created successfully, but you may need to run "npm install" manually.'));
      } else {
        console.log(chalk.yellow('  💡 Try running the CLI again or manually run "npm install" in the project directory.'));
        console.log(chalk.blue('  ℹ️  Project created successfully, but you may need to run "npm install" manually.'));
      }
    }

    console.log(chalk.green(`\n✅ Project "${projectName}" created successfully!`));
    console.log(chalk.blue('\n📋 Next steps:'));
    console.log(chalk.gray(`  cd ${projectName}`));
    
    if (features.database) {
      console.log(chalk.gray('  cp .env.example .env.local'));
      console.log(chalk.gray('  # Update .env.local with your database URL'));
      console.log(chalk.gray('  npx prisma generate'));
      console.log(chalk.gray('  npx prisma db push'));
    }
    
    console.log(chalk.gray('  npm run dev'));
    console.log(chalk.blue('\n🎉 Happy coding!'));

  } catch (error) {
    console.log(chalk.red(`❌ Error creating project: ${error.message}`));
    
    // Clean up on error with better Windows handling
    if (fs.existsSync(projectPath)) {
      try {
        fs.rmSync(projectPath, { recursive: true, force: true });
      } catch (cleanupError) {
        console.error(chalk.red('❌ Error cleaning up project directory:'), cleanupError.message);
        console.log(chalk.yellow('💡 This might be due to file system locks on Windows.'));
        console.log(chalk.yellow('💡 You may need to manually delete the project directory.'));
        console.log(chalk.gray(`   Directory: ${projectPath}`));
      }
    }
    
    process.exit(1);
  }
}

// Generate project based on selected features
async function generateProject(projectPath, projectName, features) {
  // Create basic Next.js structure
  await createBasicStructure(projectPath, projectName, features);
  
  // Add features based on selections
  if (features.authentication) {
    await addAuthentication(projectPath, features);
  }
  
  if (features.database) {
    await addDatabase(projectPath, features);
  }
  
  if (features.internationalization) {
    await addInternationalization(projectPath, features);
  }
  
  if (features.animations) {
    await addAnimations(projectPath, features);
  }
  
  if (features.dataFetching !== 'none') {
    await addDataFetching(projectPath, features);
  }
  
  if (features.stateManagement) {
    await addStateManagement(projectPath, features);
  }
  
  if (features.loadingIndicators) {
    await addLoadingIndicators(projectPath, features);
  }
  
  if (features.tailwind) {
    await addUIComponents(projectPath, features);
  }
}

// Create basic Next.js structure
async function createBasicStructure(projectPath, projectName, features) {
  // Create directories
  const dirs = [
    'src/app',
    'src/components',
    'public'
  ];
  
  // Only create src/lib when internationalization is NOT selected
  if (!features.internationalization) {
    dirs.push('src/lib');
  }
  
  for (const dir of dirs) {
    fs.mkdirSync(path.join(projectPath, dir), { recursive: true });
  }
  
  // Create package.json
  const packageJson = {
    name: projectName,
    version: "0.1.0",
    private: true,
    scripts: {
      dev: "next dev",
      build: features.database ? "prisma generate && next build" : "next build",
      start: "next start",
      lint: "next lint"
    },
    dependencies: {
      "next": "^14.2.30",
      "react": "^18",
      "react-dom": "^18"
    },
    devDependencies: {
      "@types/node": "^20.14.13",
      "@types/react": "^18",
      "@types/react-dom": "^18",
      "eslint": "^8",
      "eslint-config-next": "14.2.5",
      "typescript": "^5.5.4"
    }
  };
  
  // Add dependencies based on features
  if (features.database) {
    packageJson.dependencies["@prisma/client"] = "^6.11.1";
    packageJson.devDependencies["prisma"] = "^6.11.1";
    packageJson.prisma = { schema: "prisma/schema.prisma" };
  }
  
  if (features.authentication) {
    packageJson.dependencies["next-auth"] = "^5.0.0-beta.19";
    if (features.database) {
      packageJson.dependencies["@auth/prisma-adapter"] = "^2.10.0";
    }
    packageJson.dependencies["bcryptjs"] = "^2.4.3";
    packageJson.devDependencies["@types/bcryptjs"] = "^2.4.6";
  }
  
  if (features.internationalization) {
    packageJson.dependencies["next-intl"] = "^3.17.2";
  }
  
  if (features.animations) {
    packageJson.dependencies["gsap"] = "^3.13.0";
    packageJson.dependencies["@gsap/react"] = "^2.1.2";
    packageJson.dependencies["lenis"] = "^1.3.4";
  }
  
  if (features.dataFetching === 'swr' || features.dataFetching === 'both') {
    packageJson.dependencies["swr"] = "^2.3.3";
  }
  
  if (features.dataFetching === 'axios' || features.dataFetching === 'both') {
    packageJson.dependencies["axios"] = "^1.7.7";
  }
  
  if (features.stateManagement) {
    packageJson.dependencies["@reduxjs/toolkit"] = "^2.8.2";
    packageJson.dependencies["react-redux"] = "^9.2.0";
  }
  
  if (features.loadingIndicators) {
    packageJson.dependencies["nprogress"] = "^0.2.0";
    packageJson.devDependencies["@types/nprogress"] = "^0.2.3";
  }
  
  if (features.tailwind) {
    packageJson.devDependencies["autoprefixer"] = "^10.4.20";
    packageJson.devDependencies["postcss"] = "^8";
    packageJson.devDependencies["tailwindcss"] = "^3.4.1";
    
    if (features.shadcn) {
      packageJson.dependencies["@radix-ui/react-slot"] = "^1.2.3";
      packageJson.dependencies["class-variance-authority"] = "^0.7.1";
      packageJson.dependencies["clsx"] = "^2.1.1";
      packageJson.dependencies["tailwind-merge"] = "^2.4.0";
      packageJson.dependencies["tailwindcss-animate"] = "^1.0.7";
      packageJson.dependencies["lucide-react"] = "^0.414.0";
      packageJson.dependencies["next-themes"] = "^0.4.6";
      packageJson.dependencies["sonner"] = "^2.0.5";
    }
  }
  
  fs.writeFileSync(
    path.join(projectPath, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );
  
  // Create next.config.mjs
  let nextConfig = `/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: [],
  },
`;

  if (features.internationalization) {
    nextConfig = `import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: [],
  },
`;

    nextConfig += `  env: {
    // DATABASE
    DATABASE_URL: process.env.DATABASE_URL,

    // NEXTAUTH
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,

    // AUTH_GOOGLE
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
  },
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        // matching all API routes
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,DELETE,PATCH,POST,PUT,OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization, X-API-Key" },
        ]
      }
    ]
  },
};

export default ${features.internationalization ? 'withNextIntl(nextConfig)' : 'nextConfig'};`;
  } else {
    nextConfig += `};

export default nextConfig;`;
  }
  
  fs.writeFileSync(path.join(projectPath, 'next.config.mjs'), nextConfig);
  
  // Create basic app structure
  const appLayout = `import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '${projectName}',
  description: 'Generated by arif-create-next-app',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}`;

  fs.writeFileSync(path.join(projectPath, 'src/app/layout.tsx'), appLayout);
  
  // Create basic page with conditional styling
  let pageContent;
  
  if (features.animations && features.tailwind && features.shadcn) {
    pageContent = `'use client';

import { FadeIn, Scale, Stagger, ScrollReveal } from '@/components';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <FadeIn direction="up" delay={0.2}>
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            Welcome to ${projectName}!
          </h1>
        </FadeIn>
        
        <FadeIn direction="up" delay={0.4}>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl text-center">
            A modern Next.js application with beautiful animations and smooth interactions.
          </p>
        </FadeIn>

        <Scale delay={0.6}>
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <code className="text-lg font-mono text-gray-800">
              Get started by editing src/app/page.tsx
            </code>
          </div>
        </Scale>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal direction="up">
            <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
              Animation Components
            </h2>
          </ScrollReveal>

          <Stagger stagger={0.2}>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">✨</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Fade In</h3>
                  <p className="text-gray-600">Smooth fade in animations with directional support</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-green-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">📏</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Scale</h3>
                  <p className="text-gray-600">Scale animations with bounce effects</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">🎭</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Stagger</h3>
                  <p className="text-gray-600">Staggered animations for multiple elements</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">👁️</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Scroll Reveal</h3>
                  <p className="text-gray-600">Animations triggered by scroll position</p>
                </div>
              </ScrollReveal>
            </div>
          </Stagger>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <FadeIn direction="up">
            <h2 className="text-4xl font-bold mb-6">
              Ready to build something amazing?
            </h2>
          </FadeIn>
          
          <FadeIn direction="up" delay={0.2}>
            <p className="text-xl mb-8 text-gray-300">
              Start building your next project with these powerful animation components.
            </p>
          </FadeIn>

          <Scale delay={0.4}>
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors">
              Get Started
            </button>
          </Scale>
        </div>
      </section>
    </div>
  );
}`;
  } else if (features.animations && features.tailwind && !features.shadcn) {
    pageContent = `'use client';

import { FadeIn, Scale, Stagger, ScrollReveal } from '@/components';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <FadeIn direction="up" delay={0.2}>
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            Welcome to ${projectName}!
          </h1>
        </FadeIn>
        
        <FadeIn direction="up" delay={0.4}>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl text-center">
            A modern Next.js application with beautiful animations and smooth interactions.
          </p>
        </FadeIn>

        <Scale delay={0.6}>
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <code className="text-lg font-mono text-gray-800">
              Get started by editing src/app/page.tsx
            </code>
          </div>
        </Scale>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal direction="up">
            <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
              Animation Components
            </h2>
          </ScrollReveal>

          <Stagger stagger={0.2}>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">✨</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Fade In</h3>
                  <p className="text-gray-600">Smooth fade in animations with directional support</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-green-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">📏</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Scale</h3>
                  <p className="text-gray-600">Scale animations with bounce effects</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">🎭</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Stagger</h3>
                  <p className="text-gray-600">Staggered animations for multiple elements</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                  <div className="w-16 h-16 bg-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <span className="text-white text-2xl">👁️</span>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Scroll Reveal</h3>
                  <p className="text-gray-600">Animations triggered by scroll position</p>
                </div>
              </ScrollReveal>
            </div>
          </Stagger>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <FadeIn direction="up">
            <h2 className="text-4xl font-bold mb-6">
              Ready to build something amazing?
            </h2>
          </FadeIn>
          
          <FadeIn direction="up" delay={0.2}>
            <p className="text-xl mb-8 text-gray-300">
              Start building your next project with these powerful animation components.
            </p>
          </FadeIn>

          <Scale delay={0.4}>
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors">
              Get Started
            </button>
          </Scale>
        </div>
      </section>
    </div>
  );
}`;
  } else if (features.animations && !features.tailwind) {
    pageContent = `'use client';

import { FadeIn, Scale, Stagger, ScrollReveal } from '@/components';

export default function Home() {
  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%)' 
    }}>
      {/* Hero Section */}
      <section style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh', 
        padding: '80px 16px' 
      }}>
        <FadeIn direction="up" delay={0.2}>
          <h1 style={{ 
            fontSize: '3.75rem', 
            fontWeight: 'bold', 
            color: '#111827', 
            marginBottom: '24px',
            textAlign: 'center'
          }}>
            Welcome to ${projectName}!
          </h1>
        </FadeIn>
        
        <FadeIn direction="up" delay={0.4}>
          <p style={{ 
            fontSize: '1.25rem', 
            color: '#6b7280', 
            marginBottom: '32px', 
            maxWidth: '32rem', 
            textAlign: 'center' 
          }}>
            A modern Next.js application with beautiful animations and smooth interactions.
          </p>
        </FadeIn>

        <Scale delay={0.6}>
          <div style={{ 
            backgroundColor: 'white', 
            borderRadius: '8px', 
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
            padding: '24px', 
            marginBottom: '32px' 
          }}>
            <code style={{ 
              fontSize: '1.125rem', 
              fontFamily: 'monospace', 
              color: '#1f2937' 
            }}>
              Get started by editing src/app/page.tsx
            </code>
          </div>
        </Scale>
      </section>

      {/* Features Section */}
      <section style={{ 
        padding: '80px 16px', 
        backgroundColor: '#f9fafb' 
      }}>
        <div style={{ 
          maxWidth: '72rem', 
          margin: '0 auto' 
        }}>
          <ScrollReveal direction="up">
            <h2 style={{ 
              fontSize: '2.25rem', 
              fontWeight: 'bold', 
              textAlign: 'center', 
              color: '#111827', 
              marginBottom: '64px' 
            }}>
              Animation Components
            </h2>
          </ScrollReveal>

          <Stagger stagger={0.2}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '32px' 
            }}>
              <ScrollReveal direction="up">
                <div style={{ 
                  backgroundColor: 'white', 
                  borderRadius: '8px', 
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
                  padding: '24px', 
                  textAlign: 'center' 
                }}>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    backgroundColor: '#3b82f6', 
                    borderRadius: '50%', 
                    margin: '0 auto 16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <span style={{ 
                      color: 'white', 
                      fontSize: '1.5rem' 
                    }}>✨</span>
                  </div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    marginBottom: '8px' 
                  }}>Fade In</h3>
                  <p style={{ 
                    color: '#6b7280' 
                  }}>Smooth fade in animations with directional support</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div style={{ 
                  backgroundColor: 'white', 
                  borderRadius: '8px', 
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
                  padding: '24px', 
                  textAlign: 'center' 
                }}>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    backgroundColor: '#10b981', 
                    borderRadius: '50%', 
                    margin: '0 auto 16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <span style={{ 
                      color: 'white', 
                      fontSize: '1.5rem' 
                    }}>📏</span>
                  </div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    marginBottom: '8px' 
                  }}>Scale</h3>
                  <p style={{ 
                    color: '#6b7280' 
                  }}>Scale animations with bounce effects</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div style={{ 
                  backgroundColor: 'white', 
                  borderRadius: '8px', 
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
                  padding: '24px', 
                  textAlign: 'center' 
                }}>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    backgroundColor: '#8b5cf6', 
                    borderRadius: '50%', 
                    margin: '0 auto 16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <span style={{ 
                      color: 'white', 
                      fontSize: '1.5rem' 
                    }}>🎭</span>
                  </div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    marginBottom: '8px' 
                  }}>Stagger</h3>
                  <p style={{ 
                    color: '#6b7280' 
                  }}>Staggered animations for multiple elements</p>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up">
                <div style={{ 
                  backgroundColor: 'white', 
                  borderRadius: '8px', 
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
                  padding: '24px', 
                  textAlign: 'center' 
                }}>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    backgroundColor: '#f59e0b', 
                    borderRadius: '50%', 
                    margin: '0 auto 16px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <span style={{ 
                      color: 'white', 
                      fontSize: '1.5rem' 
                    }}>👁️</span>
                  </div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: '600', 
                    marginBottom: '8px' 
                  }}>Scroll Reveal</h3>
                  <p style={{ 
                    color: '#6b7280' 
                  }}>Animations triggered by scroll position</p>
                </div>
              </ScrollReveal>
            </div>
          </Stagger>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ 
        padding: '80px 16px', 
        backgroundColor: '#111827', 
        color: 'white' 
      }}>
        <div style={{ 
          maxWidth: '56rem', 
          margin: '0 auto', 
          textAlign: 'center' 
        }}>
          <FadeIn direction="up">
            <h2 style={{ 
              fontSize: '2.25rem', 
              fontWeight: 'bold', 
              marginBottom: '24px' 
            }}>
              Ready to build something amazing?
            </h2>
          </FadeIn>
          
          <FadeIn direction="up" delay={0.2}>
            <p style={{ 
              fontSize: '1.25rem', 
              marginBottom: '32px', 
              color: '#d1d5db' 
            }}>
              Start building your next project with these powerful animation components.
            </p>
          </FadeIn>

          <Scale delay={0.4}>
            <button style={{ 
              backgroundColor: '#2563eb', 
              color: 'white', 
              fontWeight: 'bold', 
              padding: '12px 32px', 
              borderRadius: '8px', 
              fontSize: '1.125rem', 
              border: 'none', 
              cursor: 'pointer',
              transition: 'background-color 0.15s ease-in-out'
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = '#1d4ed8';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = '#2563eb';
            }}>
              Get Started
            </button>
          </Scale>
        </div>
      </section>
    </div>
  );
}`;
  } else if (features.tailwind && features.shadcn) {
    pageContent = `export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <main className="flex flex-col items-center justify-center flex-1 px-20 text-center">
        <h1 className="text-6xl font-bold">
          Welcome to ${projectName}!
        </h1>
        <p className="mt-3 text-2xl">
          Get started by editing{' '}
          <code className="p-3 font-mono text-lg bg-gray-100 rounded-md">
            src/app/page.tsx
          </code>
        </p>
      </main>
    </div>
  );
}`;
  } else if (features.tailwind && !features.shadcn) {
    pageContent = `export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2">
      <main className="flex flex-col items-center justify-center flex-1 px-20 text-center">
        <h1 className="text-6xl font-bold">
          Welcome to ${projectName}!
        </h1>
        <p className="mt-3 text-2xl">
          Get started by editing{' '}
          <code className="p-3 font-mono text-lg bg-gray-100 rounded-md">
            src/app/page.tsx
          </code>
        </p>
      </main>
    </div>
  );
}`;
  } else {
    pageContent = `export default function Home() {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh', 
      padding: '8px 0' 
    }}>
      <main style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        flex: 1, 
        padding: '0 80px', 
        textAlign: 'center' 
      }}>
        <h1 style={{ 
          fontSize: '3.75rem', 
          fontWeight: 'bold', 
          margin: 0 
        }}>
          Welcome to ${projectName}!
        </h1>
        <p style={{ 
          marginTop: '12px', 
          fontSize: '1.5rem',
          margin: '12px 0 0 0'
        }}>
          Get started by editing{' '}
          <code style={{ 
            padding: '12px', 
            fontFamily: 'monospace', 
            fontSize: '1.125rem', 
            backgroundColor: '#f3f4f6', 
            borderRadius: '6px' 
          }}>
            src/app/page.tsx
          </code>
        </p>
      </main>
    </div>
  );
}`;
  }

  // Only create pages in src/app when internationalization is NOT selected
  if (!features.internationalization) {
    fs.writeFileSync(path.join(projectPath, 'src/app/page.tsx'), pageContent);
  }
  
  // Create basic globals.css with conditional styling
  let globalsCss;
  
  if (features.tailwind) {
    if (features.shadcn) {
      globalsCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 84% 4.9%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 94.1%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}`;
    } else {
      globalsCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --foreground-rgb: 0, 0, 0;
  --background-start-rgb: 214, 219, 220;
  --background-end-rgb: 255, 255, 255;
}

@media (prefers-color-scheme: dark) {
  :root {
    --foreground-rgb: 255, 255, 255;
    --background-start-rgb: 0, 0, 0;
    --background-end-rgb: 0, 0, 0;
  }
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}`;
    }
  } else {
    globalsCss = `/* Global Styles */
* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html,
body {
  max-width: 100vw;
  overflow-x: hidden;
}

body {
  color: #000;
  background: #fff;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

a {
  color: inherit;
  text-decoration: none;
}

@media (prefers-color-scheme: dark) {
  html {
    color-scheme: dark;
  }
  
  body {
    color: #fff;
    background: #000;
  }
}`;
  }

  // Only create globals.css in src/app when internationalization is NOT selected
  if (!features.internationalization) {
    fs.writeFileSync(path.join(projectPath, 'src/app/globals.css'), globalsCss);
  }
  
  // Create .eslintrc.json
  const eslintConfig = {
    extends: "next/core-web-vitals"
  };
  
  fs.writeFileSync(
    path.join(projectPath, '.eslintrc.json'),
    JSON.stringify(eslintConfig, null, 2)
  );
  
  // Create tsconfig.json
  const tsconfig = {
    compilerOptions: {
      target: "es5",
      lib: ["dom", "dom.iterable", "es6"],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: "esnext",
      moduleResolution: "bundler",
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: "preserve",
      incremental: true,
      plugins: [
        {
          name: "next"
        }
      ],
      baseUrl: ".",
      paths: {
        "@/*": ["./src/*"]
      }
    },
    include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    exclude: ["node_modules"]
  };
  
  fs.writeFileSync(
    path.join(projectPath, 'tsconfig.json'),
    JSON.stringify(tsconfig, null, 2)
  );
  
  // Create .gitignore
  const gitignore = `# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts

# prisma
/prisma/migrations
`;

  fs.writeFileSync(path.join(projectPath, '.gitignore'), gitignore);
  
  // Create README.md
  const readme = `# ${projectName}

This is a [Next.js](https://nextjs.org/) project bootstrapped with [arif-create-next-app](https://github.com/webdevarif/arif-create-next-app).

## Getting Started

First, run the development server:

\`\`\`bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying \`src/app/page.tsx\`. The page auto-updates as you edit the file.

## Features

${features.authentication ? '✅ Authentication (NextAuth.js)' : '❌ Authentication'}
${features.database ? '✅ Database (Prisma)' : '❌ Database'}
${features.internationalization ? '✅ Internationalization (next-intl)' : '❌ Internationalization'}
${features.animations ? '✅ Animations (GSAP + Lenis)' : '❌ Animations'}
${features.dataFetching !== 'none' ? `✅ Data Fetching (${features.dataFetching})` : '❌ Data Fetching'}
${features.stateManagement ? '✅ State Management (Redux)' : '❌ State Management'}
${features.loadingIndicators ? '✅ Loading Indicators (nprogress)' : '❌ Loading Indicators'}
${features.tailwind ? (features.shadcn ? '✅ Tailwind CSS + Shadcn UI' : '✅ Tailwind CSS only') : '❌ UI Components'}

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
`;

  fs.writeFileSync(path.join(projectPath, 'README.md'), readme);

  // Create middleware.ts if authentication or internationalization is selected
  if (features.authentication || features.internationalization) {
    const middlewareTs = `import { NextRequest, NextResponse } from 'next/server';
${features.internationalization ? `import createMiddleware from 'next-intl/middleware';
import { locales } from '${features.internationalization ? '@/app/[locale]/lib/navigation' : '@/lib/navigation'}';` : ''}
${features.authentication ? `import { auth } from "${features.internationalization ? '@/app/[locale]/lib/auth' : '@/lib/auth'}";` : ''}
import { removeLocalePrefix } from '${features.internationalization ? '@/app/[locale]/lib/utils' : '@/lib/utils'}';

${features.authentication ? `import { 
  PUBLIC_ROUTES, 
  LOGIN, 
  API_AUTH_PREFIX, 
  AUTH_ROUTES, 
  PROTECTED_ROUTES, 
  DEFAULT_LOGIN_REDIRECT,
} from '${features.internationalization ? '@/app/[locale]/lib/routes' : '@/lib/routes'}';` : ''}

${features.internationalization ? `// Create internationalization middleware with specified locales and settings
const intlMiddleware = createMiddleware({
  locales,
  localePrefix: 'as-needed',
  defaultLocale: 'en'
});` : ''}

// Function to check if the pathname matches any of the routes in the provided list
const isRouteMatched = (pathname: string, routes: string[]) => {
  return routes.some(route => pathname === route || pathname.startsWith(route + '/'));
};

${features.authentication ? `const authMiddleware = auth(async (req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const pathname = removeLocalePrefix(nextUrl.pathname);

  const isApiRoute = isRouteMatched(pathname, API_AUTH_PREFIX);
  const isAuthRoute = isRouteMatched(pathname, AUTH_ROUTES);
  const isPublicRoute = isRouteMatched(pathname, PUBLIC_ROUTES);
  const isProtectedRoute = isRouteMatched(pathname, PROTECTED_ROUTES);
  
  // Handle different route scenarios
  if (isApiRoute) {
    return;
  }

  if (isAuthRoute && isLoggedIn) {
    return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
  }
  
  if (!isLoggedIn && isProtectedRoute) {
    return NextResponse.redirect(new URL(LOGIN, nextUrl));
  }

  ${features.internationalization ? `if (isLoggedIn && (isPublicRoute || isProtectedRoute)) {
    return intlMiddleware(req);
  }

  return intlMiddleware(req);` : `return NextResponse.next();`}
});` : ''}

// Main middleware function to handle requests
export default function middleware(req: NextRequest) {
  ${features.internationalization ? `
  // Apply internationalization middleware for all requests
  return intlMiddleware(req);
  ` : `
  const { pathname } = req.nextUrl;
  const cleanPathname = removeLocalePrefix(pathname);
  const isPublicPage = isRouteMatched(cleanPathname, PUBLIC_ROUTES);

  if (isPublicPage) {
    return NextResponse.next();
  } else {
    ${features.authentication ? `return (authMiddleware as any)(req);` : `return NextResponse.next();`}
  }
  `}
}

// Configuration for the middleware matcher
export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};`;

    fs.writeFileSync(path.join(projectPath, 'src/middleware.ts'), middlewareTs);
  }
}

// Add authentication feature
async function addAuthentication(projectPath, features) {
  console.log('  🔐 Adding authentication...');
  
  // Create auth configuration
  const authConfig = `import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
${features.database ? `import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";` : ''}
import { PasswordUtils } from "@/lib/utils";

export const authConfig: NextAuthOptions = {
  ${features.database ? 'adapter: PrismaAdapter(db),' : ''}
  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        try {
          ${features.database ? `
          const user = await db.user.findFirst({
            where: {
              OR: [
                { email: credentials.username },
                { username: credentials.username },
                { phone: credentials.username }
              ]
            }
          });

          if (!user || !user.password) {
            return null;
          }

          const isPasswordValid = await PasswordUtils.comparePassword(
            credentials.password,
            user.password
          );

          if (!isPasswordValid) {
            return null;
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            username: user.username,
            phone: user.phone,
            role: user.role,
            is_active: user.is_active,
            is_superuser: user.is_superuser,
            plan: user.plan,
            emailVerified: user.emailVerified,
          };` : `
          // Mock user for demo purposes
          return {
            id: "1",
            name: "Demo User",
            email: credentials.username,
            username: credentials.username,
            role: "user",
            is_active: true,
            is_superuser: false,
            plan: "FREE",
            emailVerified: new Date(),
          };`}
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      }
    })
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.username = user.username;
        token.phone = user.phone;
        token.role = user.role;
        token.is_active = user.is_active;
        token.is_superuser = user.is_superuser;
        token.plan = user.plan;
        token.emailVerified = user.emailVerified;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.sub!;
        session.user.username = token.username;
        session.user.phone = token.phone;
        session.user.role = token.role;
        session.user.is_active = token.is_active;
        session.user.is_superuser = token.is_superuser;
        session.user.plan = token.plan;
        session.user.emailVerified = token.emailVerified;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
    error: "/error",
  }
};`;

  // Only create lib files when internationalization is NOT selected
  if (!features.internationalization) {
    fs.writeFileSync(path.join(projectPath, 'src/lib/auth.config.ts'), authConfig);

    // Create auth.ts
    const authTs = `import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);`;

    fs.writeFileSync(path.join(projectPath, 'src/lib/auth.ts'), authTs);
  }

  // Create API route
  const apiDir = path.join(projectPath, 'src/app/api/auth/[...nextauth]');
  fs.mkdirSync(apiDir, { recursive: true });
  
  const apiRoute = `import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;`;

  fs.writeFileSync(path.join(apiDir, 'route.ts'), apiRoute);

  // Create login page
  const loginDir = path.join(projectPath, 'src/app/login');
  fs.mkdirSync(loginDir, { recursive: true });
  
  const loginPage = `'use client';

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        console.error('Login failed:', result.error);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
              create a new account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="username" className="sr-only">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Username or email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(loginDir, 'page.tsx'), loginPage);

  // Create register page
  const registerDir = path.join(projectPath, 'src/app/register');
  fs.mkdirSync(registerDir, { recursive: true });
  
  const registerPage = `'use client';

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    try {
      // In a real app, you would make an API call to register the user
      // For demo purposes, we'll simulate registration and then sign them in
      console.log('Registering user:', formData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Auto sign in after registration
      const result = await signIn('credentials', {
        username: formData.username,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        setError('Registration failed. Please try again.');
        console.error('Registration failed:', result.error);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setError('Registration failed. Please try again.');
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              sign in to your existing account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? 'Creating account...' : 'Create account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(registerDir, 'page.tsx'), registerPage);

  // Create dashboard page
  const dashboardDir = path.join(projectPath, 'src/app/dashboard');
  fs.mkdirSync(dashboardDir, { recursive: true });
  
  const dashboardPage = `'use client';

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session) {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to your Dashboard!
              </h1>
              <p className="text-gray-600 mb-4">
                Hello, {session.user?.name || session.user?.email}!
              </p>
              <button
                onClick={() => signOut()}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(dashboardDir, 'page.tsx'), dashboardPage);

  // Update layout to include SessionProvider
  const layoutPath = path.join(projectPath, 'src/app/layout.tsx');
  let layoutContent = fs.readFileSync(layoutPath, 'utf8');
  
  layoutContent = layoutContent.replace(
    "import type { Metadata } from 'next'\nimport './globals.css'",
    `import type { Metadata } from 'next'\nimport './globals.css'\nimport { SessionProvider } from 'next-auth/react'`
  );
  
  layoutContent = layoutContent.replace(
    '<body>{children}</body>',
    '<body><SessionProvider>{children}</SessionProvider></body>'
  );
  
  fs.writeFileSync(layoutPath, layoutContent);
}

// Add database feature
async function addDatabase(projectPath, features) {
  console.log('  🗄️  Adding database...');
  
  // Create prisma directory
  const prismaDir = path.join(projectPath, 'prisma');
  fs.mkdirSync(prismaDir, { recursive: true });
  
  // Create schema.prisma
  const schema = `// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  username      String?   @unique
  phone         String?   @unique
  password      String?
  role          String    @default("user")
  is_active     Boolean   @default(true)
  is_superuser  Boolean   @default(false)
  plan          String    @default("FREE")
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts Account[]
  sessions Session[]
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}`;

  fs.writeFileSync(path.join(prismaDir, 'schema.prisma'), schema);
  
  // Create db.ts
  const dbTs = `import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;`;

  // Only create lib files when internationalization is NOT selected
  if (!features.internationalization) {
    fs.writeFileSync(path.join(projectPath, 'src/lib/db.ts'), dbTs);
    
    // Create utils.ts for password hashing
    const utilsTs = `import bcrypt from 'bcryptjs';

export function removeLocalePrefix(pathname: string): string {
  // Remove locale prefix from pathname (e.g., /en/dashboard -> /dashboard)
  const localePattern = new RegExp('^/[a-z]{2}(/|$)');
  return pathname.replace(localePattern, '/');
}

export class PasswordUtils {
  static async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }
}`;

    fs.writeFileSync(path.join(projectPath, 'src/lib/utils.ts'), utilsTs);
  }
  
  // Create .env.example
  const envExample = `# Database
DATABASE_URL="mysql://username:password@localhost:3306/database_name"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"`;

  fs.writeFileSync(path.join(projectPath, '.env.example'), envExample);
}

// Add internationalization feature
async function addInternationalization(projectPath, features) {
  console.log('  🌍 Adding internationalization...');
  
  // Only create [locale] structure if internationalization is selected
  if (!features.internationalization) {
    return;
  }
  
  // Create i18n directory
  const i18nDir = path.join(projectPath, 'i18n');
  fs.mkdirSync(i18nDir, { recursive: true });
  
  // Create request.ts
  const requestTs = `import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// Can be imported from a shared config
const locales = ['en', 'bn'];

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming \`locale\` parameter is valid
  if (!locales.includes(locale as any)) notFound();

  return {
    messages: (await import(\`../messages/\${locale}.json\`)).default
  };
});`;

  fs.writeFileSync(path.join(i18nDir, 'request.ts'), requestTs);
  
  // Create messages directory
  const messagesDir = path.join(projectPath, 'messages');
  fs.mkdirSync(messagesDir, { recursive: true });
  
  // Create English messages
  const enJson = `{
  "Home": {
    "title": "Welcome to My App",
    "description": "A modern Next.js application with internationalization support.",
    "login": "Login",
    "register": "Sign Up"
  },
  "Auth": {
    "login": {
      "title": "Sign in to your account",
      "description": "Welcome back! Please sign in to continue",
      "fields": {
        "username": "Email/Username/Phone",
        "password": "Password"
      },
      "submit": "Sign in",
      "submitting": "Signing in...",
      "success": "Login successful",
      "error": "Login failed"
    },
    "register": {
      "title": "Create your account",
      "description": "Join us today! Create your account to get started",
      "fields": {
        "username": "Username",
        "email": "Email",
        "password": "Password",
        "confirmPassword": "Confirm Password"
      },
      "submit": "Create account",
      "submitting": "Creating account...",
      "success": "Account created successfully",
      "error": "Registration failed"
    }
  },
  "Common": {
    "language": "Language",
    "theme": "Theme",
    "notFound": "Page Not Found",
    "notFoundDescription": "The page you're looking for doesn't exist.",
    "goHome": "Go Home"
  }
}`;

  fs.writeFileSync(path.join(messagesDir, 'en.json'), enJson);
  
  // Create Bengali messages
  const bnJson = `{
  "Home": {
    "title": "আমার অ্যাপে স্বাগতম",
    "description": "একটি আধুনিক Next.js অ্যাপ্লিকেশন যাতে রয়েছে আন্তর্জাতিকীকরণ সহায়তা।",
    "login": "লগ ইন",
    "register": "সাইন আপ"
  },
  "Auth": {
    "login": {
      "title": "আপনার অ্যাকাউন্টে সাইন ইন করুন",
      "description": "আবার স্বাগতম! চালিয়ে যেতে দয়া করে সাইন ইন করুন",
      "fields": {
        "username": "ইমেইল/ইউজারনেম/ফোন",
        "password": "পাসওয়ার্ড"
      },
      "submit": "সাইন ইন",
      "submitting": "সাইন ইন করা হচ্ছে...",
      "success": "লগইন সফল",
      "error": "লগইন ব্যর্থ"
    },
    "register": {
      "title": "আপনার অ্যাকাউন্ট তৈরি করুন",
      "description": "আজই আমাদের সাথে যোগ দিন! শুরু করতে আপনার অ্যাকাউন্ট তৈরি করুন",
      "fields": {
        "username": "ইউজারনেম",
        "email": "ইমেইল",
        "password": "পাসওয়ার্ড",
        "confirmPassword": "পাসওয়ার্ড নিশ্চিত করুন"
      },
      "submit": "অ্যাকাউন্ট তৈরি করুন",
      "submitting": "অ্যাকাউন্ট তৈরি করা হচ্ছে...",
      "success": "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে",
      "error": "নিবন্ধন ব্যর্থ"
    }
  },
  "Common": {
    "language": "ভাষা",
    "theme": "থিম",
    "notFound": "পৃষ্ঠা পাওয়া যায়নি",
    "notFoundDescription": "আপনি যে পৃষ্ঠাটি খুঁজছেন তা বিদ্যমান নেই।",
    "goHome": "হোমে যান"
  }
}`;

  fs.writeFileSync(path.join(messagesDir, 'bn.json'), bnJson);
  
  // Create navigation.ts
  const navigationTs = `import { createSharedPathnamesNavigation } from 'next-intl/navigation';

export const locales = ['en', 'bn'] as const;
export type Locale = (typeof locales)[number];

export const { Link, redirect, usePathname, useRouter } =
  createSharedPathnamesNavigation({ locales });`;

  // Create lib directory in [locale] folder
  const localeLibDir = path.join(projectPath, 'src/app/[locale]/lib');
  fs.mkdirSync(localeLibDir, { recursive: true });
  
  fs.writeFileSync(path.join(localeLibDir, 'navigation.ts'), navigationTs);
  
  // Create utils.ts in [locale] folder
  const utilsTs = `import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function removeLocalePrefix(pathname: string): string {
  // Remove locale prefix from pathname (e.g., /en/dashboard -> /dashboard)
  const localePattern = new RegExp('^/[a-z]{2}(/|$)');
  return pathname.replace(localePattern, '/');
}

export class PasswordUtils {
  static async hashPassword(password: string): Promise<string> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.hash(password, 12);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    const bcrypt = await import('bcryptjs');
    return bcrypt.compare(password, hashedPassword);
  }
}`;

  fs.writeFileSync(path.join(localeLibDir, 'utils.ts'), utilsTs);
  
  // Create routes.ts first
  const routesTs = `// Base routes
export const LOGIN = "/login";
export const REGISTER = "/register";
export const ERROR = "/error";
export const ROOT = "/";
export const DASHBOARD = "/dashboard";
export const DEFAULT_LOGIN_REDIRECT = DASHBOARD;

export const API_AUTH_PREFIX = [
    "/api"
];

export const PUBLIC_ROUTES = [
    ROOT,
    "/products",
    "/about-us",
];

export const AUTH_ROUTES = [
    LOGIN,
    REGISTER,
];

export const PROTECTED_ROUTES = [
    DEFAULT_LOGIN_REDIRECT,
    "/management",
];

// Frontend Routes
export const FRONTEND_ROUTES = {
    HOME: ROOT,
    ABOUT_US: '/about-us',
    PRICING: '/pricing',
    FEATURES: '/features',
    CONTACT: '/contact',
    LOGIN: '/login',
    REGISTER: '/register',
}`;

  fs.writeFileSync(path.join(localeLibDir, 'routes.ts'), routesTs);
  
  // Create auth files in [locale] folder
  const authConfig = `import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";

// Mock user data (replace with your actual user data source)
const mockUsers = [
  {
    id: "1",
    email: "admin@example.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.5K2", // password: "admin123"
    name: "Admin User",
  },
  {
    id: "2", 
    email: "user@example.com",
    password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.5K2", // password: "admin123"
    name: "Regular User",
  },
];

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = mockUsers.find((u) => u.email === credentials.email);
        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/error",
  }
};`;

  fs.writeFileSync(path.join(localeLibDir, 'auth.config.ts'), authConfig);

  const authTs = `import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);`;

  fs.writeFileSync(path.join(localeLibDir, 'auth.ts'), authTs);

  // Create dynamic folder structure based on internationalization
  const appDir = path.join(projectPath, 'src/app');
  const pagesDir = features.internationalization ? 
    path.join(appDir, '[locale]') : 
    appDir;
  
  if (features.internationalization) {
    fs.mkdirSync(pagesDir, { recursive: true });
  }

  // Create globals.css in [locale] folder
  let globalsCss;
  
  if (features.tailwind) {
    globalsCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --popover: 0 0% 100%;
  --popover-foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --secondary: 210 40% 96%;
  --secondary-foreground: 222.2 84% 4.9%;
  --muted: 210 40% 96%;
  --muted-foreground: 215.4 16.3% 46.9%;
  --accent: 210 40% 96%;
  --accent-foreground: 222.2 84% 4.9%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  --border: 214.3 31.8% 91.4%;
  --input: 214.3 31.8% 91.4%;
  --ring: 221.2 83.2% 53.3%;
  --radius: 0.5rem;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  --popover: 222.2 84% 4.9%;
  --popover-foreground: 210 40% 98%;
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 84% 4.9%;
  --secondary: 217.2 32.6% 17.5%;
  --secondary-foreground: 210 40% 98%;
  --muted: 217.2 32.6% 17.5%;
  --muted-foreground: 215 20.2% 65.1%;
  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 210 40% 98%;
  --border: 217.2 32.6% 17.5%;
  --input: 217.2 32.6% 17.5%;
  --ring: 224.3 76.3% 94.1%;
}

* {
  border-color: hsl(var(--border));
}

body {
  color: hsl(var(--foreground));
  background: hsl(var(--background));
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}`;
  } else {
    globalsCss = `* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html,
body {
  max-width: 100vw;
  overflow-x: hidden;
}

body {
  color: rgb(var(--foreground-rgb));
  background: linear-gradient(
      to bottom,
      transparent,
      rgb(var(--background-end-rgb))
    )
    rgb(var(--background-start-rgb));
}

a {
  color: inherit;
  text-decoration: none;
}

@media (prefers-color-scheme: dark) {
  html {
    color-scheme: dark;
  }
}

:root {
  --foreground-rgb: 0, 0, 0;
  --background-start-rgb: 214, 219, 220;
  --background-end-rgb: 255, 255, 255;
}

@media (prefers-color-scheme: dark) {
  :root {
    --foreground-rgb: 255, 255, 255;
    --background-start-rgb: 0, 0, 0;
    --background-end-rgb: 0, 0, 0;
  }
}

body {
  color: #000;
  background: #fff;
}

@media (prefers-color-scheme: dark) {
  body {
    color: #fff;
    background: #000;
  }
}`;
  }

  fs.writeFileSync(path.join(pagesDir, 'globals.css'), globalsCss);

  // Move existing pages to appropriate folder based on internationalization
  if (features.internationalization) {
    const pagesToMove = ['page.tsx', 'layout.tsx', 'globals.css'];
    for (const page of pagesToMove) {
      const sourcePath = path.join(projectPath, 'src/app', page);
      const destPath = path.join(pagesDir, page);
      
      if (fs.existsSync(sourcePath)) {
        fs.renameSync(sourcePath, destPath);
      }
    }
  }

  // Create new root layout.tsx that handles locale routing
  const rootLayoutTsx = `import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
${features.internationalization ? '' : "import './globals.css';"}

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Create Next App',
  description: 'Generated by create next app',
};

const locales = ['en', 'bn'];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  // Validate that the incoming \`locale\` parameter is valid
  if (!locales.includes(locale as any)) notFound();

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={inter.className}>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}`;

  fs.writeFileSync(path.join(projectPath, 'src/app/layout.tsx'), rootLayoutTsx);

  // Update layout.tsx to remove NextIntlClientProvider (handled in root)
  const localeLayoutPath = path.join(pagesDir, 'layout.tsx');
  if (fs.existsSync(localeLayoutPath)) {
    let localeLayoutContent = fs.readFileSync(localeLayoutPath, 'utf8');
    
    // Remove NextIntlClientProvider imports and usage
    localeLayoutContent = localeLayoutContent.replace(/import.*NextIntlClientProvider.*\n/g, '');
    localeLayoutContent = localeLayoutContent.replace(/<NextIntlClientProvider[^>]*>/g, '');
    localeLayoutContent = localeLayoutContent.replace(/<\/NextIntlClientProvider>/g, '');
    
    // Update the layout to be simpler
    const simpleLocaleLayout = `import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Create Next App',
  description: 'Generated by create next app',
};

export default function LocaleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}`;

    fs.writeFileSync(localeLayoutPath, simpleLocaleLayout);
  }

  // Create [locale]/page.tsx with internationalization and conditional styling
  let localePageTsx;
  
  if (features.animations) {
    localePageTsx = `import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';
import { FadeIn, Scale, Stagger, ScrollReveal } from '@/components';

export default function HomePage() {
  const t = useTranslations('Home');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with language switcher */}
      <header className="p-4 flex justify-end">
        <LangSwitcher />
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <FadeIn direction="up" delay={0.2}>
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            {t('title')}
          </h1>
        </FadeIn>
        
        <FadeIn direction="up" delay={0.4}>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl text-center">
            {t('description')}
          </p>
        </FadeIn>

        <Scale delay={0.6}>
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <code className="text-lg font-mono text-gray-800">
              Get started by editing src/app/[locale]/page.tsx
            </code>
          </div>
        </Scale>
      </section>
    </div>
  );
}`;
  } else if (features.tailwind && features.shadcn) {
    localePageTsx = `import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function HomePage() {
  const t = useTranslations('Home');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with language switcher */}
      <header className="p-4 flex justify-end">
        <LangSwitcher />
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <h1 className="text-6xl font-bold text-gray-900 mb-6">
          {t('title')}
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl text-center">
          {t('description')}
        </p>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <code className="text-lg font-mono text-gray-800">
            Get started by editing src/app/[locale]/page.tsx
          </code>
        </div>
      </section>
    </div>
  );
}`;
  } else if (features.tailwind && !features.shadcn) {
    localePageTsx = `import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function HomePage() {
  const t = useTranslations('Home');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with language switcher */}
      <header className="p-4 flex justify-end">
        <LangSwitcher />
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center min-h-screen py-20 px-4">
        <h1 className="text-6xl font-bold text-gray-900 mb-6">
          {t('title')}
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl text-center">
          {t('description')}
        </p>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <code className="text-lg font-mono text-gray-800">
            Get started by editing src/app/[locale]/page.tsx
          </code>
        </div>
      </section>
    </div>
  );
}`;
  } else {
    localePageTsx = `import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function HomePage() {
  const t = useTranslations('Home');

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%)' 
    }}>
      {/* Header with language switcher */}
      <header style={{ 
        padding: '16px', 
        display: 'flex', 
        justifyContent: 'flex-end' 
      }}>
        <LangSwitcher />
      </header>

      {/* Hero Section */}
      <section style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh', 
        padding: '80px 16px' 
      }}>
        <h1 style={{ 
          fontSize: '3.75rem', 
          fontWeight: 'bold', 
          color: '#111827', 
          marginBottom: '24px',
          textAlign: 'center'
        }}>
          {t('title')}
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', 
          color: '#6b7280', 
          marginBottom: '32px', 
          maxWidth: '32rem', 
          textAlign: 'center' 
        }}>
          {t('description')}
        </p>

        <div style={{ 
          backgroundColor: 'white', 
          borderRadius: '8px', 
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', 
          padding: '24px', 
          marginBottom: '32px' 
        }}>
          <code style={{ 
            fontSize: '1.125rem', 
            fontFamily: 'monospace', 
            color: '#1f2937' 
          }}>
            Get started by editing src/app/[locale]/page.tsx
          </code>
        </div>
      </section>
    </div>
  );
}`;
  }

  fs.writeFileSync(path.join(pagesDir, 'page.tsx'), localePageTsx);

  // Create login/page.tsx
  const localeLoginDir = path.join(pagesDir, 'login');
  fs.mkdirSync(localeLoginDir, { recursive: true });

  // Create login page with conditional styling
  let localeLoginPage;
  
  if (features.uiComponents) {
    localeLoginPage = `'use client';

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function LoginPage() {
  const t = useTranslations('Auth.login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        console.error('Login failed:', result.error);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div className="flex justify-end">
          <LangSwitcher />
        </div>
        
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('title')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
              create a new account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="username" className="sr-only">
                {t('fields.username')}
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder={t('fields.username')}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                {t('fields.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder={t('fields.password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? t('submitting') : t('submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}`;
  } else {
    localeLoginPage = `'use client';

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function LoginPage() {
  const t = useTranslations('Auth.login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        console.error('Login failed:', result.error);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      backgroundColor: '#f9fafb' 
    }}>
      <div style={{ 
        maxWidth: '28rem', 
        width: '100%', 
        padding: '0 1rem' 
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          marginBottom: '2rem' 
        }}>
          <LangSwitcher />
        </div>
        
        <div>
          <h2 style={{ 
            marginTop: '1.5rem', 
            textAlign: 'center', 
            fontSize: '1.875rem', 
            fontWeight: '800', 
            color: '#111827' 
          }}>
            {t('title')}
          </h2>
          <p style={{ 
            marginTop: '0.5rem', 
            textAlign: 'center', 
            fontSize: '0.875rem', 
            color: '#6b7280' 
          }}>
            Or{' '}
            <Link href="/register" style={{ 
              fontWeight: '500', 
              color: '#4f46e5', 
              textDecoration: 'none' 
            }}>
              create a new account
            </Link>
          </p>
        </div>
        <form style={{ 
          marginTop: '2rem' 
        }} onSubmit={handleSubmit}>
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '1rem' 
          }}>
            <div>
              <label htmlFor="username" style={{ 
                position: 'absolute', 
                width: '1px', 
                height: '1px', 
                padding: 0, 
                margin: '-1px', 
                overflow: 'hidden', 
                clip: 'rect(0, 0, 0, 0)', 
                whiteSpace: 'nowrap', 
                border: 0 
              }}>
                {t('fields.username')}
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                style={{ 
                  appearance: 'none', 
                  display: 'block', 
                  width: '100%', 
                  padding: '0.5rem 0.75rem', 
                  border: '1px solid #d1d5db', 
                  borderRadius: '0.375rem', 
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out'
                }}
                placeholder={t('fields.username')}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4f46e5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div>
              <label htmlFor="password" style={{ 
                position: 'absolute', 
                width: '1px', 
                height: '1px', 
                padding: 0, 
                margin: '-1px', 
                overflow: 'hidden', 
                clip: 'rect(0, 0, 0, 0)', 
                whiteSpace: 'nowrap', 
                border: 0 
              }}>
                {t('fields.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                style={{ 
                  appearance: 'none', 
                  display: 'block', 
                  width: '100%', 
                  padding: '0.5rem 0.75rem', 
                  border: '1px solid #d1d5db', 
                  borderRadius: '0.375rem', 
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out'
                }}
                placeholder={t('fields.password')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={(e) => {
                  e.target.style.borderColor = '#4f46e5';
                  e.target.style.boxShadow = '0 0 0 3px rgba(79, 70, 229, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d1d5db';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem' }}>
            <button
              type="submit"
              disabled={isLoading}
              style={{ 
                width: '100%', 
                display: 'flex', 
                justifyContent: 'center', 
                padding: '0.5rem 1rem', 
                border: 'none', 
                borderRadius: '0.375rem', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                color: 'white', 
                backgroundColor: isLoading ? '#9ca3af' : '#4f46e5', 
                cursor: isLoading ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.15s ease-in-out'
              }}
              onMouseEnter={(e) => {
                if (!isLoading) {
                  e.target.style.backgroundColor = '#4338ca';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoading) {
                  e.target.style.backgroundColor = '#4f46e5';
                }
              }}
            >
              {isLoading ? t('submitting') : t('submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}`;
  }

  fs.writeFileSync(path.join(localeLoginDir, 'page.tsx'), localeLoginPage);

  // Create register/page.tsx
  const localeRegisterDir = path.join(pagesDir, 'register');
  fs.mkdirSync(localeRegisterDir, { recursive: true });

  const localeRegisterPage = `'use client';

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function RegisterPage() {
  const t = useTranslations('Auth.register');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    try {
      // In a real app, you would make an API call to register the user
      console.log('Registering user:', formData);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Auto sign in after registration
      const result = await signIn('credentials', {
        username: formData.username,
        password: formData.password,
        redirect: false,
      });

      if (result?.error) {
        setError(t('error'));
        console.error('Registration failed:', result.error);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setError(t('error'));
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div className="flex justify-end">
          <LangSwitcher />
        </div>
        
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('title')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              sign in to your existing account
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                {t('fields.username')}
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder={t('fields.username')}
                value={formData.username}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                {t('fields.email')}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder={t('fields.email')}
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                {t('fields.password')}
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder={t('fields.password')}
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                {t('fields.confirmPassword')}
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder={t('fields.confirmPassword')}
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {isLoading ? t('submitting') : t('submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(localeRegisterDir, 'page.tsx'), localeRegisterPage);

  // Create dashboard/page.tsx
  const localeDashboardDir = path.join(pagesDir, 'dashboard');
  fs.mkdirSync(localeDashboardDir, { recursive: true });

  const localeDashboardPage = `'use client';

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTranslations } from 'next-intl';
import { LangSwitcher } from '@/components/LangSwitcher';

export default function DashboardPage() {
  const t = useTranslations('Auth.login');
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session) {
    router.push('/login');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <LangSwitcher />
          </div>
          
          <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to your Dashboard!
              </h1>
              <p className="text-gray-600 mb-4">
                Hello, {session.user?.name || session.user?.email}!
              </p>
              <button
                onClick={() => signOut()}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(localeDashboardDir, 'page.tsx'), localeDashboardPage);

  // Create not-found.tsx
  const notFoundTsx = `import { useTranslations } from 'next-intl';
import { Link } from '${features.internationalization ? '@/app/[locale]/lib/navigation' : '@/lib/navigation'}';

export default function NotFound() {
  const t = useTranslations('Common');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          {t('notFound')}
        </h2>
        <p className="text-gray-600 mb-8">
          {t('notFoundDescription')}
        </p>
        <Link 
          href="/"
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          {t('goHome')}
        </Link>
      </div>
    </div>
  );
}`;

  fs.writeFileSync(path.join(pagesDir, 'not-found.tsx'), notFoundTsx);

  // Middleware is already created in createBasicStructure if authentication is selected
  // Only create simple i18n middleware if no authentication
  if (!features.authentication) {
    // Middleware is already created in createBasicStructure function
  }
  
  // Create language switcher component
  const componentsDir = path.join(projectPath, 'src/components');
  fs.mkdirSync(componentsDir, { recursive: true });
  
  // Create language switcher with conditional styling
  let langSwitcherTsx;
  
  if (features.tailwind && features.shadcn) {
    langSwitcherTsx = `'use client';

import { useRouter, usePathname } from '${features.internationalization ? '@/app/[locale]/lib/navigation' : '@/lib/navigation'}';
import { useLocale } from 'next-intl';

export function LangSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const switchLanguage = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale as 'en' | 'bn' });
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => switchLanguage('en')}
        className={\`px-3 py-1 rounded text-sm font-medium transition-colors \${
          locale === 'en' 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
        }\`}
      >
        English
      </button>
      <button
        onClick={() => switchLanguage('bn')}
        className={\`px-3 py-1 rounded text-sm font-medium transition-colors \${
          locale === 'bn' 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
        }\`}
      >
        বাংলা
      </button>
    </div>
  );
}`;
  } else if (features.tailwind && !features.shadcn) {
    langSwitcherTsx = `'use client';

import { useRouter, usePathname } from '${features.internationalization ? '@/app/[locale]/lib/navigation' : '@/lib/navigation'}';
import { useLocale } from 'next-intl';

export function LangSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const switchLanguage = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale as 'en' | 'bn' });
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => switchLanguage('en')}
        className={\`px-3 py-1 rounded text-sm font-medium transition-colors \${
          locale === 'en' 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }\`}
      >
        English
      </button>
      <button
        onClick={() => switchLanguage('bn')}
        className={\`px-3 py-1 rounded text-sm font-medium transition-colors \${
          locale === 'bn' 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }\`}
      >
        বাংলা
      </button>
    </div>
  );
}`;
  } else {
    langSwitcherTsx = `'use client';

import { useRouter, usePathname } from '${features.internationalization ? '@/app/[locale]/lib/navigation' : '@/lib/navigation'}';
import { useLocale } from 'next-intl';

export function LangSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const switchLanguage = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale as 'en' | 'bn' });
  };

  return (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => switchLanguage('en')}
        className={\`px-3 py-1 rounded text-sm font-medium transition-colors \${
          locale === 'en' 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }\`}
      >
        English
      </button>
      <button
        onClick={() => switchLanguage('bn')}
        className={\`px-3 py-1 rounded text-sm font-medium transition-colors \${
          locale === 'bn' 
            ? 'bg-blue-600 text-white' 
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }\`}
      >
        বাংলা
      </button>
    </div>
  );
}`;
  }

  fs.writeFileSync(path.join(componentsDir, 'LangSwitcher.tsx'), langSwitcherTsx);
}

// Add animations feature
async function addAnimations(projectPath, features) {
  console.log('  ✨ Adding animations...');
  
  // Create GSAP provider
  const gsapProviderTsx = `'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function GsapProvider({ children }: { children: React.ReactNode }) {
  useGSAP(() => {
    // Set default GSAP settings
    gsap.defaults({ 
      ease: "power2.inOut",
      duration: 0.8
    });

    // Initialize ScrollTrigger
    ScrollTrigger.refresh();
  });

  return <>{children}</>;
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/GsapProvider.tsx'), gsapProviderTsx);

  // Create animation components
  const componentsDir = path.join(projectPath, 'src/components');
  fs.mkdirSync(componentsDir, { recursive: true });

  // Fade in animation component
  const fadeInComponent = `'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  className?: string;
}

export function FadeIn({ 
  children, 
  delay = 0, 
  duration = 0.8, 
  direction = 'up',
  className = ''
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) {
      const element = ref.current;
      
      // Set initial state based on direction
      const initialProps = {
        opacity: 0,
        y: direction === 'up' ? 30 : direction === 'down' ? -30 : 0,
        x: direction === 'left' ? 30 : direction === 'right' ? -30 : 0,
      };

      gsap.set(element, initialProps);

      // Animate in
      gsap.to(element, {
        opacity: 1,
        y: 0,
        x: 0,
        duration,
        delay,
        ease: "power2.out"
      });
    }
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/FadeIn.tsx'), fadeInComponent);

  // Scale animation component
  const scaleComponent = `'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface ScaleProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  scale?: number;
  className?: string;
}

export function Scale({ 
  children, 
  delay = 0, 
  duration = 0.6, 
  scale = 0.8,
  className = ''
}: ScaleProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) {
      const element = ref.current;
      
      gsap.set(element, { 
        scale,
        opacity: 0
      });

      gsap.to(element, {
        scale: 1,
        opacity: 1,
        duration,
        delay,
        ease: "back.out(1.7)"
      });
    }
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/Scale.tsx'), scaleComponent);

  // Stagger animation component
  const staggerComponent = `'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

interface StaggerProps {
  children: React.ReactNode;
  delay?: number;
  stagger?: number;
  className?: string;
}

export function Stagger({ 
  children, 
  delay = 0, 
  stagger = 0.1,
  className = ''
}: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) {
      const elements = ref.current.children;
      
      gsap.set(elements, { 
        opacity: 0,
        y: 20
      });

      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay,
        stagger,
        ease: "power2.out"
      });
    }
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/Stagger.tsx'), staggerComponent);

  // Scroll reveal component
  const scrollRevealComponent = `'use client';

import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  duration?: number;
  className?: string;
}

export function ScrollReveal({ 
  children, 
  direction = 'up',
  distance = 50,
  duration = 0.8,
  className = ''
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (ref.current) {
      const element = ref.current;
      
      const initialProps = {
        opacity: 0,
        y: direction === 'up' ? distance : direction === 'down' ? -distance : 0,
        x: direction === 'left' ? distance : direction === 'right' ? -distance : 0,
      };

      gsap.set(element, initialProps);

      ScrollTrigger.create({
        trigger: element,
        start: "top 80%",
        end: "bottom 20%",
        onEnter: () => {
          gsap.to(element, {
            opacity: 1,
            y: 0,
            x: 0,
            duration,
            ease: "power2.out"
          });
        }
      });
    }
  }, { scope: ref });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/ScrollReveal.tsx'), scrollRevealComponent);

  // Create components index file
  const componentsIndex = `// Animation Components
export { FadeIn } from './FadeIn';
export { Scale } from './Scale';
export { Stagger } from './Stagger';
export { ScrollReveal } from './ScrollReveal';

// Providers
export { default as GsapProvider } from './GsapProvider';
export { LenisProvider } from './LenisProvider';
`;

  fs.writeFileSync(path.join(projectPath, 'src/components/index.ts'), componentsIndex);
  
  // Create Lenis provider
  const lenisProviderTsx = `'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/LenisProvider.tsx'), lenisProviderTsx);
}

// Add data fetching feature
async function addDataFetching(projectPath, features) {
  console.log('  📡 Adding data fetching...');
  
  if (features.dataFetching === 'swr' || features.dataFetching === 'both') {
    // Create SWR provider
    const swrProviderTsx = `'use client';

import { SWRConfig } from 'swr';

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig 
      value={{
        revalidateOnFocus: false,
        revalidateIfStale: false,
        fetcher: (resource, init) => fetch(resource, init).then(res => res.json())
      }}
    >
      {children}
    </SWRConfig>
  );
}`;

    fs.writeFileSync(path.join(projectPath, 'src/components/SWRProvider.tsx'), swrProviderTsx);
  }
  
  if (features.dataFetching === 'axios' || features.dataFetching === 'both') {
    // Create axios instance
    const axiosConfigTs = `import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Add auth token if available
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth-token');
      if (token) {
        config.headers.Authorization = \`Bearer \${token}\`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth-token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;`;

    // Create axios file in appropriate location based on internationalization
    if (features.internationalization) {
      // When internationalization is selected, create in [locale]/lib
      const localeLibDir = path.join(projectPath, 'src/app/[locale]/lib');
      fs.mkdirSync(localeLibDir, { recursive: true });
      fs.writeFileSync(path.join(localeLibDir, 'axios.ts'), axiosConfigTs);
    } else {
      // When internationalization is not selected, create in regular lib
      const libDir = path.join(projectPath, 'src/lib');
      fs.mkdirSync(libDir, { recursive: true });
      fs.writeFileSync(path.join(projectPath, 'src/lib/axios.ts'), axiosConfigTs);
    }
  }
}

// Add state management feature
async function addStateManagement(projectPath, features) {
  console.log('  🏪 Adding state management...');
  
  // Create store directory
  const storeDir = path.join(projectPath, 'src/store');
  fs.mkdirSync(storeDir, { recursive: true });
  
  // Create store index
  const storeIndexTs = `import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;`;

  fs.writeFileSync(path.join(storeDir, 'index.ts'), storeIndexTs);
  
  // Create auth slice
  const authSliceTs = `import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  isAuthenticated: boolean;
  user: { 
    id: string; 
    name: string; 
    email: string;
    username?: string;
    role?: string;
    plan?: string;
  } | null;
  token: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth: (state, action: PayloadAction<{ 
      user: { 
        id: string; 
        name: string; 
        email: string;
        username?: string;
        role?: string;
        plan?: string;
      }; 
      token: string 
    }>) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    clearAuth: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    },
  },
});

export const { setAuth, clearAuth } = authSlice.actions;
export default authSlice.reducer;`;

  fs.writeFileSync(path.join(storeDir, 'authSlice.ts'), authSliceTs);
  
  // Create Redux provider
  const reduxProviderTsx = `'use client';

import { Provider } from 'react-redux';
import { store } from '@/store';

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>;
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/ReduxProvider.tsx'), reduxProviderTsx);
}

// Add loading indicators feature
async function addLoadingIndicators(projectPath, features) {
  console.log('  ⏳ Adding loading indicators...');
  
  // Create nprogress provider
  const nprogressProviderTsx = `'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

export function NProgressProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    NProgress.done();
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleStart = () => NProgress.start();
    const handleComplete = () => NProgress.done();

    // Listen for route changes
    window.addEventListener('beforeunload', handleStart);
    window.addEventListener('load', handleComplete);

    return () => {
      window.removeEventListener('beforeunload', handleStart);
      window.removeEventListener('load', handleComplete);
    };
  }, []);

  return <>{children}</>;
}`;

  fs.writeFileSync(path.join(projectPath, 'src/components/NProgressProvider.tsx'), nprogressProviderTsx);
  
  // Create nprogress CSS
  const nprogressCss = `#nprogress {
  pointer-events: none;
}

#nprogress .bar {
  background: #3b82f6;
  position: fixed;
  z-index: 1031;
  top: 0;
  left: 0;
  width: 100%;
  height: 2px;
}

#nprogress .peg {
  display: block;
  position: absolute;
  right: 0px;
  width: 100px;
  height: 100%;
  box-shadow: 0 0 10px #3b82f6, 0 0 5px #3b82f6;
  opacity: 1.0;
  transform: rotate(3deg) translate(0px, -4px);
}

#nprogress .spinner {
  display: block;
  position: fixed;
  z-index: 1031;
  top: 15px;
  right: 15px;
}

#nprogress .spinner-icon {
  width: 18px;
  height: 18px;
  box-sizing: border-box;
  border: solid 2px transparent;
  border-top-color: #3b82f6;
  border-left-color: #3b82f6;
  border-radius: 50%;
  animation: nprogress-spinner 400ms linear infinite;
}

.nprogress-custom-parent {
  overflow: hidden;
  position: relative;
}

.nprogress-custom-parent #nprogress .spinner,
.nprogress-custom-parent #nprogress .bar {
  position: absolute;
}

@keyframes nprogress-spinner {
  0%   { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}`;

  // Create styles directory first
  const stylesDir = path.join(projectPath, 'src/styles');
  fs.mkdirSync(stylesDir, { recursive: true });
  
  fs.writeFileSync(path.join(projectPath, 'src/styles/nprogress.css'), nprogressCss);
}

// Add UI components feature (Tailwind CSS + optional Shadcn UI)
async function addUIComponents(projectPath, features) {
  console.log('  🎨 Adding UI components...');
  
  // Create tailwind config
  let tailwindConfigTs;
  
  if (features.shadcn) {
    tailwindConfigTs = `import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
export default config`;
  } else {
    tailwindConfigTs = `import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
export default config`;
  }

  fs.writeFileSync(path.join(projectPath, 'tailwind.config.ts'), tailwindConfigTs);
  
  // Create postcss config
  const postcssConfigMjs = `/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}

export default config`;

  fs.writeFileSync(path.join(projectPath, 'postcss.config.mjs'), postcssConfigMjs);
  
  if (features.shadcn) {
    // Create utils.ts for Shadcn
    const utilsTs = `import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}`;

    // Create utils file in appropriate location based on internationalization
    if (features.internationalization) {
      // When internationalization is selected, create in [locale]/lib
      const localeLibDir = path.join(projectPath, 'src/app/[locale]/lib');
      fs.mkdirSync(localeLibDir, { recursive: true });
      fs.writeFileSync(path.join(localeLibDir, 'utils.ts'), utilsTs);
    } else {
      // When internationalization is not selected, create in regular lib
      const libDir = path.join(projectPath, 'src/lib');
      fs.mkdirSync(libDir, { recursive: true });
      fs.writeFileSync(path.join(projectPath, 'src/lib/utils.ts'), utilsTs);
    }
    
    // Create ui directory for Shadcn components
    const uiDir = path.join(projectPath, 'src/components/ui');
    fs.mkdirSync(uiDir, { recursive: true });
    
    // Create basic button component
    const buttonTsx = `import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }`;

    fs.writeFileSync(path.join(projectPath, 'src/components/ui/button.tsx'), buttonTsx);
    
    // Create theme provider
    const themeProviderTsx = `'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}`;

    fs.writeFileSync(path.join(projectPath, 'src/components/ThemeProvider.tsx'), themeProviderTsx);
    
    // Create theme changer component
    const themeChangerTsx = `'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeChanger() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10"
    >
      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}`;

    fs.writeFileSync(path.join(projectPath, 'src/components/ThemeChanger.tsx'), themeChangerTsx);
  }
}

// Helper function to copy directory recursively
async function copyDirectory(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      await copyDirectory(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Run the main function
main().catch((error) => {
  console.log(chalk.red(`❌ Unexpected error: ${error.message}`));
  process.exit(1);
});
