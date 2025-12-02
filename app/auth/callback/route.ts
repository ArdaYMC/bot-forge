import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    // if "next" is in param, use it as the redirect URL
    const next = searchParams.get('next') ?? '/'

    if (code) {
        const supabase = createClient(
            "https://yzrouawbdjfdeogylfll.supabase.co",
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cm91YXdiZGpmZGVvZ3lsZmxsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNTE5NDUsImV4cCI6MjA3OTcyNzk0NX0.vGk9eLhB5cFqjOC8p6izaCncsj1AJnOI--UgZDejmqo"
        )
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
            return NextResponse.redirect(`${origin}${next}`)
        }
    }

    // return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
