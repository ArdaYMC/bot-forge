import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://yzrouawbdjfdeogylfll.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cm91YXdiZGpmZGVvZ3lsZmxsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTE5NDUsImV4cCI6MjA3OTcyNzk0NX0.vGk9eLhB5cFqjOC8p6izaCncsj1AJnOI--UgZDejmqo"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
