// Bridge types: re-export the generated Supabase Database and keep local app-level shapes
import type { Database as SupabaseDatabase } from '@/lib/supabase/database.types';

export type Database = SupabaseDatabase;

// App-level attachment used in chat message payloads
export interface FileAttachment {
  fileName: string;
  content: string; // Base64 encoded content
  mimeType: string;
}

// Prefer using generated types for DB rows
export type Conversation = SupabaseDatabase['public']['Tables']['conversations']['Row'];
export type Profile = SupabaseDatabase['public']['Tables']['profiles']['Row'];

// App-level Message shape used by chat UI (not bound to DB schema)
export interface Message {
  id: string;
  session_id: string;
  computed_session_user_id: string;
  message: {
    type: 'human' | 'ai';
    content: string;
    files?: FileAttachment[];
  };
  created_at: string;
}
