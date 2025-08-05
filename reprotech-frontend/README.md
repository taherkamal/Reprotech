# Reprotech Frontend

A modern React frontend for the Reprotech Veterinary Biotechnology Platform.

## Features

- 🎨 Modern UI with Tailwind CSS
- 🔐 Authentication with JWT
- 📊 Real-time data with React Query
- 🚀 Fast development with Vite
- 📱 Responsive design
- 🔍 Search and pagination
- 📋 Data tables with sorting

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **React Query** - Data fetching
- **React Router** - Navigation
- **Axios** - HTTP client
- **Heroicons** - Icons

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend server running on port 8000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/      # React contexts (Auth, etc.)
├── pages/         # Page components
├── services/      # API services
└── index.css      # Global styles
```

## API Integration

The frontend connects to the backend API at `/api`. The proxy is configured in `vite.config.ts` to forward requests to `http://localhost:8000`.

## Authentication

- Login page with email/password
- JWT token storage in localStorage
- Protected routes
- Automatic token refresh

## Available Pages

- **Dashboard** - Overview with statistics
- **Animals** - Animal management with search and pagination
- **Customers** - Customer management
- **Login** - Authentication

## Development

### Adding New Pages

1. Create a new component in `src/pages/`
2. Add the route in `src/App.tsx`
3. Add navigation link in `src/components/Sidebar.tsx`

### API Integration

1. Add API calls in `src/services/api.ts`
2. Use React Query for data fetching
3. Handle loading and error states

### Styling

- Use Tailwind CSS classes
- Custom components in `src/index.css`
- Responsive design with mobile-first approach

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8000
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Contributing

1. Follow the existing code style
2. Add TypeScript types for new components
3. Test your changes thoroughly
4. Update documentation as needed
