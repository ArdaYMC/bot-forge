-- Create sessions table
create table sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  bot_id uuid references bots(id) on delete cascade not null,
  title text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add session_id to messages table
alter table messages add column session_id uuid references sessions(id) on delete cascade;

-- Enable RLS for sessions
alter table sessions enable row level security;

-- Create policies for sessions
create policy "Users can view their own sessions" on sessions
  for select using (auth.uid() = user_id);

create policy "Users can insert their own sessions" on sessions
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own sessions" on sessions
  for update using (auth.uid() = user_id);

create policy "Users can delete their own sessions" on sessions
  for delete using (auth.uid() = user_id);

-- Update messages policies to optionally check session ownership (implicit via user_id)
-- Existing policies on messages check auth.uid() = user_id, which is still valid.
