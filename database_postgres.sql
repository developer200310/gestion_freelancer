-- Database Schema for Supabase (PostgreSQL)

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Freelancers table
CREATE TABLE IF NOT EXISTS freelancers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    skill VARCHAR(255),
    rate NUMERIC,
    experience INTEGER,
    city VARCHAR(255),
    status VARCHAR(50) DEFAULT 'available',
    photo TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Scraped Places table
CREATE TABLE IF NOT EXISTS scraped_places (
    id SERIAL PRIMARY KEY,
    business_name VARCHAR(255) UNIQUE, -- Changed from 'name' to match backend
    address TEXT,
    rating NUMERIC,
    phone VARCHAR(50),
    url TEXT, -- Renamed to url to match routes
    city VARCHAR(255),
    search_keyword VARCHAR(255),
    search_location VARCHAR(500), -- Added to store full search context
    reviews INTEGER, -- Renamed to reviews to match routes
    scraped_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Favorites tables (if exists)
CREATE TABLE IF NOT EXISTS favorites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    freelancer_id INTEGER REFERENCES freelancers(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, freelancer_id)
);
