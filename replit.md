# Overview

This is a WhatsApp bot deployment platform that allows users to create, manage, and deploy WhatsApp chatbots. The application provides a dashboard interface for monitoring bot status, viewing deployment statistics, and managing bot configurations. It features real-time updates through WebSocket connections and integrates with the WhatsApp Baileys library for WhatsApp API functionality.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Updates**: WebSocket connection for live bot status and deployment updates

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with WebSocket support for real-time features
- **Database ORM**: Drizzle ORM for type-safe database operations
- **WhatsApp Integration**: Baileys library for WhatsApp Web API functionality
- **Session Management**: File-based authentication state storage for WhatsApp sessions

## Data Storage
- **Database**: PostgreSQL using Neon serverless database
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection Pooling**: Neon serverless connection pooling for optimal performance
- **Data Models**: Users, bots, deployments, activities, and system metrics tables

## Key Features
- **Bot Management**: Create, start, stop, restart, and delete WhatsApp bots
- **Deployment Queue**: Managed deployment system with job queuing
- **Real-time Monitoring**: Live dashboard with bot status updates
- **Activity Logging**: Comprehensive activity tracking for all bot operations
- **Resource Monitoring**: System metrics for CPU, memory, and bot slot usage
- **Template System**: Pre-built bot templates for quick deployment

## Authentication & Authorization
- **User Management**: Basic user authentication system with demo user fallback
- **Session Storage**: PostgreSQL-based session management with connect-pg-simple
- **Security**: Environment-based configuration for sensitive data

## Development Setup
- **Development Mode**: Hot module replacement with Vite development server
- **Production Build**: Optimized builds with esbuild for server and Vite for client
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Path Aliases**: Configured aliases for clean import statements

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **express**: Web application framework for Node.js
- **@whiskeysockets/baileys**: WhatsApp Web API implementation
- **@tanstack/react-query**: Server state management for React

## UI Component Libraries
- **@radix-ui/\***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating type-safe component variants
- **cmdk**: Command palette component

## Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **tsx**: TypeScript execution environment
- **drizzle-kit**: Database migration and introspection tools

## Utility Libraries
- **ws**: WebSocket implementation for real-time features
- **date-fns**: Date manipulation library
- **zod**: Schema validation library
- **react-hook-form**: Form state management
- **wouter**: Lightweight routing library

## Database & Storage
- **connect-pg-simple**: PostgreSQL session store
- **@hapi/boom**: HTTP error objects

The application uses a modern tech stack optimized for real-time WhatsApp bot management with a focus on developer experience and type safety throughout the codebase.