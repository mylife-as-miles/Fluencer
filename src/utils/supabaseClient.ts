import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Supabase URL or Anon Key is not defined in environment variables."
  );
  // You might want to throw an error or handle this more robustly
  // depending on your application's needs.
}

export const supabase: SupabaseClient = createClient(
  supabaseUrl!,
  supabaseAnonKey!
);

