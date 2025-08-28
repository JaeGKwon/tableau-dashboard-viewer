# Overview

This is a Tableau Dashboard Viewer application built as a full-stack web application. The project serves as a centralized portal for viewing and managing Tableau dashboards within an organization (specifically Tyson Foods based on the branding). The application provides a clean, responsive interface for users to authenticate with Tableau Server and access multiple dashboards through a sidebar navigation system.

The application follows a modern web architecture with a React frontend, Express.js backend, and PostgreSQL database integration using Drizzle ORM. It's designed to be both a standalone dashboard viewer and a potential integration point for Tableau Server authentication workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript, built using Vite for fast development and bundling
- **UI Components**: Shadcn/ui component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design tokens matching Tyson Foods branding
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **API Design**: RESTful API with JSON responses
- **Error Handling**: Centralized error middleware with structured error responses
- **Request Logging**: Custom middleware for API request/response logging
- **Development Setup**: Hot reload support with Vite integration for full-stack development

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon serverless PostgreSQL for cloud-hosted database
- **Schema Management**: Drizzle Kit for migrations and schema synchronization
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **In-Memory Fallback**: MemStorage class for development/testing without database

## Database Schema Design
The application uses three main entities:
- **Users**: For authentication and user management
- **Dashboards**: For storing dashboard configurations (name, URL, icon, description)
- **User Sessions**: For managing Tableau Server session state and authentication tokens

All tables use UUID primary keys and include audit timestamps for creation tracking.

## Authentication and Authorization
- **Planned Integration**: Tableau Server authentication via redirect flow
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Current State**: Simulated authentication for development (production would integrate with Tableau's auth system)
- **User Context**: User information maintained in application state post-authentication

## Component Architecture
- **Layout Components**: Header, Sidebar, and main content area with responsive design
- **Specialized Components**: Dashboard viewer with iframe embedding, login prompts, and loading states
- **UI Components**: Comprehensive design system with buttons, cards, dialogs, and form elements
- **Mobile Responsiveness**: Collapsible sidebar with overlay for mobile devices

# External Dependencies

## Third-Party UI Libraries
- **Radix UI**: Headless UI components for accessibility and behavior (@radix-ui/react-*)
- **Shadcn/ui**: Pre-built component library built on Radix UI primitives
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe CSS class composition utility

## Database and ORM
- **Drizzle ORM**: Type-safe PostgreSQL ORM with schema validation (drizzle-orm, drizzle-zod)
- **Neon Database**: Serverless PostgreSQL provider (@neondatabase/serverless)
- **Connection Pooling**: Built-in connection management through Neon's serverless driver

## Development and Build Tools
- **Vite**: Frontend build tool with HMR and TypeScript support
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer
- **TSX**: TypeScript execution for development server

## State Management and Data Fetching
- **TanStack Query**: Server state management with caching, background updates, and error handling
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition

## Planned Tableau Integration
- **Tableau Server**: External BI platform for dashboard hosting and authentication
- **Embedding**: Dashboard content delivered via iframe embedding
- **Authentication Flow**: OAuth or SAML integration with Tableau Server (environment-configurable)

## Replit-Specific Integrations
- **Development Banner**: Replit development environment indicator
- **Runtime Error Overlay**: Development error reporting (@replit/vite-plugin-runtime-error-modal)
- **Cartographer**: Replit code navigation and analysis tool (development only)