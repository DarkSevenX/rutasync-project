/*
  # Create Users and Messages Tables

  ## Summary
  This migration creates the core database structure for the fleet management system,
  starting with user authentication and public chat messaging functionality.

  ## 1. New Tables
    
  ### `users`
  - `id` (uuid, primary key) - Unique identifier for each user
  - `email` (text, unique, not null) - User email for login
  - `password_hash` (text, not null) - Hashed password for security
  - `full_name` (text, not null) - User's full name
  - `role` (text, not null) - User role: 'admin', 'supervisor', or 'conductor'
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `messages`
  - `id` (uuid, primary key) - Unique identifier for each message
  - `user_id` (uuid, foreign key) - Reference to the user who sent the message
  - `channel` (text, not null) - Channel name (starting with 'public' for general chat)
  - `content` (text, not null) - Message content
  - `created_at` (timestamptz) - Message timestamp

  ## 2. Security
    
  ### Row Level Security (RLS)
  - Enable RLS on both tables
  - Users can read their own profile
  - Users can update their own profile (except role)
  - All authenticated users can read messages in public channel
  - All authenticated users can insert messages
  - Users can only delete their own messages

  ## 3. Important Notes
  - Passwords are stored as hashed values for security
  - The role field determines user permissions (admin, supervisor, conductor)
  - Messages support channels for future private messaging between users
  - All timestamps use UTC timezone
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'supervisor', 'conductor')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'public',
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM users WHERE id = auth.uid()));

-- RLS Policies for messages table
CREATE POLICY "Authenticated users can view public messages"
  ON messages FOR SELECT
  TO authenticated
  USING (channel = 'public');

CREATE POLICY "Authenticated users can insert messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own messages"
  ON messages FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for users table
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();