# Overview

This is a barbershop appointment booking system built as a full-stack web application. The system allows customers to view available services, select appointment dates and times, and book appointments with professional barbers. It features a modern React frontend with a Node.js/Express backend and uses PostgreSQL for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.
Language: Portuguese Brazilian (pt-BR) - Complete interface translation implemented.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for services and appointments
- **Development**: Hot reload with Vite integration in development mode
- **Error Handling**: Centralized error middleware with structured JSON responses

## Data Storage
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Shared schema definitions between frontend and backend
- **Migrations**: Drizzle Kit for database schema management
- **Fallback**: In-memory storage implementation for development/testing

## Database Schema
- **Services Table**: Stores barbershop services with pricing and duration
- **Appointments Table**: Customer bookings with contact info and service details
- **Validation**: Zod schemas for runtime type checking and API validation

## API Endpoints
- `GET /api/services` - Retrieve all available services
- `GET /api/appointments/:date` - Get appointments for specific date
- `GET /api/available-slots/:date` - Check available time slots
- `POST /api/appointments` - Create new appointment booking

## Key Features
- **Calendar Interface**: Custom calendar component for date selection with Portuguese locale
- **Time Slot Management**: Real-time availability checking with 30-minute intervals using 24-hour format
- **Service Selection**: Radio group interface for choosing barbershop services
- **Form Validation**: Client and server-side validation with error handling in Portuguese
- **Booking Confirmation**: Modal confirmation with calendar integration
- **Responsive Design**: Mobile-first design with Tailwind responsive utilities
- **Internationalization**: Complete Portuguese Brazilian translation with date-fns locale support

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Environment Configuration**: DATABASE_URL environment variable for connection string

## Development Tools
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Development Banner**: Replit development mode indicators

## UI Component Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Lucide Icons**: Consistent icon system throughout the application
- **date-fns**: Date manipulation and formatting utilities

## Build and Development
- **Vite**: Fast build tool with TypeScript support and hot module replacement
- **PostCSS**: CSS processing with Tailwind CSS integration
- **ESBuild**: Fast JavaScript bundling for production builds

## Validation and Forms
- **Zod**: Runtime type validation for API requests and responses
- **React Hook Form**: Form state management with validation integration
- **Hookform Resolvers**: Integration between React Hook Form and Zod

The application follows a modern monorepo structure with shared TypeScript definitions between client and server, ensuring type safety across the entire stack.