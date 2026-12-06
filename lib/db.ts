import { createClient } from "@supabase/supabase-js";

type CustomerRow = {
  id: string;
  email: string;
  password_hash: string;
  first_name: string | null;
  last_name: string | null;
  stripe_customer_id: string | null;
  created_at: string;
};

type Database = {
  public: {
    Tables: {
      customers: {
        Row: CustomerRow;
        Insert: Partial<CustomerRow> & Pick<CustomerRow, "email" | "password_hash">;
        Update: Partial<CustomerRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

let cached: ReturnType<typeof createClient<Database>> | null = null;

// Service-role client for server-only use (API routes). Never import this
// from a client component — the key bypasses row-level security entirely.
export function getDb() {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set.");
  }
  cached = createClient<Database>(url, key, { auth: { persistSession: false } });
  return cached;
}
