// Re-export untuk backward compatibility
// Gunakan:
//   import { createServerClient } from '@/lib/supabase.server'  (server components, actions, routes)
//   import { createBrowserClient } from '@/lib/supabase.client'  (client components)
export { createBrowserClient } from '@/lib/supabase.client'
