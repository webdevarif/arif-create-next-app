# My App - Next.js with Auth.js

A modern Next.js application with authentication, Prisma, next-intl, GSAP, SWR, Redux, and nprogress.

## Features

- **Authentication**: NextAuth.js with Google OAuth and credentials
- **Database**: Prisma with MySQL
- **Internationalization**: next-intl for multi-language support
- **Animations**: GSAP for smooth animations
- **Data Fetching**: SWR for efficient data fetching
- **State Management**: Redux Toolkit for global state
- **Loading Indicators**: nprogress for route transitions
- **UI Components**: Radix UI with Tailwind CSS
- **TypeScript**: Full TypeScript support

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp env.example .env.local
   ```
   Update the `.env.local` file with your actual values.

3. **Set up the database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open [http://localhost:3000](http://localhost:3000)** in your browser.

## Environment Variables

- `DATABASE_URL`: MySQL database connection string
- `NEXTAUTH_SECRET`: Secret key for NextAuth.js
- `NEXTAUTH_URL`: Your application URL
- `AUTH_GOOGLE_ID`: Google OAuth client ID (optional)
- `AUTH_GOOGLE_SECRET`: Google OAuth client secret (optional)
- `AUTH_GITHUB_ID`: GitHub OAuth client ID (optional)
- `AUTH_GITHUB_SECRET`: GitHub OAuth client secret (optional)

## Project Structure

```
src/
├── app/
│   ├── [locale]/          # Internationalized routes
│   │   ├── lib/           # Utilities and configurations
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   └── dashboard/     # Protected dashboard
│   ├── api/               # API routes
│   └── globals.css        # Global styles
├── components/
│   ├── providers/         # Context providers
│   ├── ui/               # Reusable UI components
│   └── common/           # Common components
├── store/                # Redux store and slices
└── styles/               # Additional styles
```

## Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint

## Technologies Used

- **Next.js 14**: React framework
- **NextAuth.js**: Authentication
- **Prisma**: Database ORM
- **next-intl**: Internationalization
- **GSAP**: Animations
- **SWR**: Data fetching
- **Redux Toolkit**: State management
- **nprogress**: Loading indicators
- **Tailwind CSS**: Styling
- **Radix UI**: UI components
- **TypeScript**: Type safety

## License

MIT
