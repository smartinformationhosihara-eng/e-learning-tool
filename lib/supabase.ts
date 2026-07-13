import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: (name: string) => cookieStore.get(name)?.value,
        set: (name: string, value: string, options: { path?: string; domain?: string; secure?: boolean }) => {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {
            // This can happen if the cookie is set in a Server Action
          }
        },
        remove: (name: string, options: { path?: string; domain?: string; secure?: boolean }) => {
          try {
            cookieStore.delete({ name, ...options });
          } catch (error) {
            // This can happen if the cookie is removed in a Server Action
          }
        },
      },
    }
  );
}