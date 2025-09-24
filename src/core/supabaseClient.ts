import { createClient } from '@supabase/supabase-js';
import env from './env';

export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          username: string;
          avatar: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          username: string;
          avatar?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          username?: string;
          avatar?: string | null;
          created_at?: string;
        };
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          content: string;
          images: string[];
          likes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content: string;
          images?: string[];
          likes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content?: string;
          images?: string[];
          likes?: number;
          created_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          chat_id: string;
          sender_id: string;
          receiver_id: string;
          content: string;
          attachment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          chat_id: string;
          sender_id: string;
          receiver_id: string;
          content: string;
          attachment?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          chat_id?: string;
          sender_id?: string;
          receiver_id?: string;
          content?: string;
          attachment?: string | null;
          created_at?: string;
        };
      };
    };
  };
};