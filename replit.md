# SurgeryDB AI - Surgical Scheduling Management System

## Overview

SurgeryDB AI is a comprehensive surgical scheduling and management system designed for healthcare facilities. The application combines traditional surgical case management with AI-powered optimization to improve operating room efficiency, resource allocation, and patient care coordination. It features real-time tracking of operating rooms, surgical teams, and cases with blockchain-based audit trails for compliance and security.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 and TypeScript using Vite as the build tool. The application follows a component-based architecture with shadcn/ui components for consistent design. Key architectural decisions include:

- **Single Page Application (SPA)**: Uses Wouter for client-side routing instead of React Router for smaller bundle size
- **State Management**: TanStack Query (React Query) handles server state management with built-in caching and real-time updates
- **Authentication System**: Complete role-based access control with protected routes and permission-based components
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Styling**: Tailwind CSS with custom CSS variables for theming and shadcn/ui component library
- **Real-time Updates**: Polling-based approach with configurable intervals for dashboard metrics and OR status
- **Error Handling**: Comprehensive error boundaries and user-friendly error states
- **Component Structure**: Modular components organized by feature (auth, admin, dashboard, realtime, notifications)

### Backend Architecture
The backend uses Express.js with TypeScript in an ESM module setup. The architecture emphasizes:

- **RESTful API Design**: Clean separation of concerns with route handlers in `/server/routes.ts`
- **Storage Abstraction**: Interface-based storage layer in `/server/storage.ts` for database operations
- **Middleware Architecture**: Request logging, error handling, and JSON parsing middleware
- **Development Integration**: Vite middleware integration for seamless full-stack development

### Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations:

- **Schema Definition**: Centralized schema in `/shared/schema.ts` with comprehensive enums for medical data
- **Database Management**: Drizzle Kit for migrations and schema management
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Type Safety**: Full TypeScript integration with Drizzle-Zod for runtime validation

### Key Data Models
- **Users**: Surgeons, administrators, and medical staff with role-based permissions
- **Operating Rooms**: Room management with specialty equipment tracking and real-time status
- **Surgical Cases**: Comprehensive case management with patient data, procedures, and scheduling
- **Surgical Teams**: Team composition and member assignments per case
- **Audit Trails**: Complete action logging for compliance and security
- **Blockchain Logs**: Immutable audit trail for critical operations

### AI Integration Architecture
The system includes AI optimization capabilities through a mock Groq client:

- **Schedule Optimization**: AI-powered recommendations for optimal OR scheduling
- **Equipment Matching**: Intelligent matching of procedures to appropriate ORs
- **Urgency-Based Prioritization**: AI consideration of case urgency and surgeon preferences
- **Decision Transparency**: AI reasoning and confidence scoring for medical staff review

### Authentication and Authorization
Currently implements a simplified user management system with plans for comprehensive authentication:

- **Role-Based Access**: Surgeon, admin, staff, and nurse roles with different permissions
- **User Management**: Basic user creation and management functionality
- **Session Handling**: Prepared for session-based authentication with PostgreSQL session store

## External Dependencies

### Core Framework Dependencies
- **@tanstack/react-query**: Server state management and caching
- **drizzle-orm & drizzle-kit**: Type-safe database ORM and migration tools
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **react-hook-form & @hookform/resolvers**: Form management and validation
- **zod & drizzle-zod**: Runtime type validation and schema validation

### UI and Design Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Modern icon library
- **wouter**: Lightweight client-side routing

### Development and Build Tools
- **vite**: Fast development server and build tool
- **typescript**: Static type checking
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production builds

### Planned Integrations
- **Supabase**: For production authentication, real-time subscriptions, and additional database features
- **Groq API**: For production AI optimization capabilities
- **HIPAA-compliant infrastructure**: For healthcare data security requirements