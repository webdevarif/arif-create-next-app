# Getting Started with @webdevarif/create-next-app

This guide will help you get started with creating your first Next.js project using @webdevarif/create-next-app.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (version 14.0.0 or higher)
- **npm** (version 6.0.0 or higher)
- **Git** (for version control)

## Installation

### Global Installation (Recommended)

```bash
npm install -g @arif/create-next-app
```

### Using npx (No Installation Required)

```bash
npx @webdevarif/create-next-app my-project
```

## Creating Your First Project

1. **Run the CLI:**
   ```bash
   npx @webdevarif/create-next-app my-awesome-project
   ```

2. **Follow the prompts:**
   - Enter your project name
   - Select features you want to include
   - Choose your preferred technologies

3. **Navigate to your project:**
   ```bash
   cd my-awesome-project
   ```

4. **Install dependencies:**
   ```bash
   npm install
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Visit `http://localhost:3000`

## Feature Selection Guide

### Authentication
- **Yes**: Includes NextAuth.js with credentials and Google OAuth
- **No**: No authentication system

### Database
- **Yes**: Includes Prisma with MySQL
- **No**: No database integration

### Internationalization
- **Yes**: Includes next-intl with English and Bengali support
- **No**: Single language only

### Animations
- **Yes**: Includes GSAP with ScrollTrigger and Lenis
- **No**: No animation libraries

### Data Fetching
- **SWR**: Modern data fetching with SWR
- **Axios**: HTTP client with Axios
- **Both**: Both SWR and Axios
- **None**: No data fetching libraries

### State Management
- **Yes**: Includes Redux Toolkit
- **No**: No state management

### Loading Indicators
- **Yes**: Includes NProgress
- **No**: No loading indicators

### UI Components
- **Tailwind + Shadcn**: Full UI system with Tailwind CSS and Shadcn UI
- **Tailwind Only**: Just Tailwind CSS
- **None**: Plain CSS

## Project Structure

After creating your project, you'll see a structure like this:

```
my-awesome-project/
├── src/
│   ├── app/                 # Next.js app directory
│   ├── components/          # React components
│   ├── lib/                 # Utility functions
│   └── types/               # TypeScript types
├── prisma/                  # Database schema (if selected)
├── messages/                # Translation files (if i18n selected)
├── package.json
├── tailwind.config.ts       # Tailwind config (if selected)
├── next.config.mjs
└── tsconfig.json
```

## Next Steps

1. **Configure Environment Variables:**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your values
   ```

2. **Set up Database (if Prisma selected):**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

3. **Customize Your Project:**
   - Edit components in `src/components/`
   - Add pages in `src/app/`
   - Configure themes and styling

4. **Deploy Your Project:**
   - Vercel (recommended)
   - Netlify
   - Any other hosting platform

## Troubleshooting

### Common Issues

1. **Disk Space Error:**
   - Make sure you have at least 1-2GB free space
   - Use a drive with sufficient space

2. **Permission Errors:**
   - Run with administrator privileges if needed
   - Check file permissions

3. **Node Version Issues:**
   - Ensure you're using Node.js 14.0.0 or higher
   - Update Node.js if necessary

### Getting Help

- Check the [README.md](../README.md) for detailed information
- Open an issue on [GitHub](https://github.com/webdevarif/arif-create-next-app/issues)
- Contact the author at arif@example.com

## Examples

### Basic Project
```bash
npx @webdevarif/create-next-app my-basic-project
# Select: No authentication, No database, No i18n, No animations, etc.
```

### Full-Featured Project
```bash
npx @webdevarif/create-next-app my-full-project
# Select: All features enabled
```

### E-commerce Project
```bash
npx @webdevarif/create-next-app my-ecommerce
# Select: Authentication, Database, i18n, Animations, Redux, Tailwind + Shadcn
```

Happy coding! 🚀
