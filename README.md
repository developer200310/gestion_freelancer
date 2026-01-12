# Freelancer Management System - Full Stack

## 🎯 Description
A complete web application to manage freelancers (CRUD), tailored for efficient management with automation capabilities.

## 🛠️ Technologies
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: MySQL (Compatible with Supabase only if using their external Postgres connection, but configured for MySQL here as per Project Phase 4 choice)
- **Auth**: JWT (JSON Web Token)
- **Automation**: n8n (Webhook integration)
- **Deployment**: Vercel ready

## 📋 Features
- ✅ JWT Authentication (Login/Register)
- ✅ CRUD Operations (Freelancers)
- ✅ Favorites System (Add/Remove)
- ✅ Search & Filters (Name, Status)
- ✅ Pagination
- ✅ n8n Workflow Integration (Scraping Trigger)

## 🚀 Installation

### Backend
```bash
cd backend
npm install
# Configure .env
npm run db:init # Initialize Database Tables
npm run dev     # Start Server
```

## 📝 API Documentation

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Freelancers (Items)
- `GET /api/freelancers` (Query: `?page=1&limit=6&search=...&status=...`)
- `GET /api/freelancers/:id`
- `POST /api/freelancers` (Protected)
- `PUT /api/freelancers/:id` (Protected)
- `DELETE /api/freelancers/:id` (Protected)

### Favorites
- `POST /api/favorites/:id` (Protected)
- `DELETE /api/favorites/:id` (Protected)
- `GET /api/favorites/my-favorites` (Protected)

### Scraping
- `POST /api/scraping/trigger` (Protected)

## 📊 UML Diagrams

### 1. Use Case Diagram
```mermaid
useCaseDiagram
    actor "User (Guest)" as Guest
    actor "User (Auth)" as Auth
    actor "n8n System" as N8N

    Guest --> (Register)
    Guest --> (Login)
    Guest --> (View Freelancers)

    Auth --> (Logout)
    Auth --> (Add Freelancer)
    Auth --> (Edit Own Freelancer)
    Auth --> (Delete Own Freelancer)
    Auth --> (Add/Remove Favorites)
    Auth --> (Trigger Scraping)

    (Trigger Scraping) --> N8N : Webhook
```

### 2. Class Diagram
```mermaid
classDiagram
    class User {
        +int id
        +string username
        +string email
        +string password
        +register()
        +login()
    }
    class Freelancer {
        +int id
        +string name
        +string skill
        +float rate
        +string status
        +int user_id
    }
    class Favorite {
        +int user_id
        +int freelancer_id
    }
    
    User "1" --> "*" Freelancer : created
    User "1" --> "*" Favorite : likes
```

### 3. Sequence Diagram (Auth)
```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB

    Client->>API: POST /login {email, password}
    API->>DB: SELECT * FROM users WHERE email
    DB-->>API: User Record
    API->>API: Compare Password (bcrypt)
    alt Valid
        API->>API: Generate JWT
        API-->>Client: {success: true, token, user}
    else Invalid
        API-->>Client: {success: false, message: "Invalid"}
    end
```

## 👤 Author
HAJAR

## 🛠️ Recent Updates (Jan 2026)
- **Scraping**: Fixed "Delete Selected" functionality by reordering backend routes to prevent collision with "Delete Item" endpoint.
- **Frontend**: Added missing `modal.js` to scraping page for confirmation dialogs.
- **Security**: Hardened backend endpoints to ensure proper integer parsing for IDs.
- **Reliability**: Added global error logging system and improved request validation.
