-- Create bots table
create table bots (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  role text,
  model text,
  tone text,
  knowledge_base text,
  color text,
  use_web_search boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create messages table
create table messages (
  id uuid default gen_random_uuid() primary key,
  bot_id uuid references bots(id) on delete cascade not null,
  user_id uuid references auth.users not null,
  role text not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table bots enable row level security;
alter table messages enable row level security;

-- Create policies
create policy "Users can view their own bots" on bots
  for select using (auth.uid() = user_id);

create policy "Users can insert their own bots" on bots
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own bots" on bots
  for update using (auth.uid() = user_id);

create policy "Users can delete their own bots" on bots
  for delete using (auth.uid() = user_id);

create policy "Users can view messages for their bots" on messages
  for select using (auth.uid() = user_id);

create policy "Users can insert messages for their bots" on messages
  for insert with check (auth.uid() = user_id);
