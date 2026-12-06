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

type DialerCredentialRow = {
  customer_id: string;
  dialer_url: string | null;
  username: string | null;
  password: string | null;
  updated_at: string;
};

type SupportTicketRow = {
  id: string;
  customer_id: string | null;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

type SaleRow = {
  id: string;
  customer_id: string | null;
  buyer_name: string | null;
  client_name: string;
  client_phone: string;
  lead_type: string | null;
  annual_premium: number | null;
  monthly_premium: number | null;
  handled_at: string | null;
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
      dialer_credentials: {
        Row: DialerCredentialRow;
        Insert: Partial<DialerCredentialRow> & Pick<DialerCredentialRow, "customer_id">;
        Update: Partial<DialerCredentialRow>;
        Relationships: [];
      };
      support_tickets: {
        Row: SupportTicketRow;
        Insert: Partial<SupportTicketRow> & Pick<SupportTicketRow, "email" | "subject" | "message">;
        Update: Partial<SupportTicketRow>;
        Relationships: [];
      };
      sales: {
        Row: SaleRow;
        Insert: Partial<SaleRow> & Pick<SaleRow, "client_name" | "client_phone">;
        Update: Partial<SaleRow>;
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
