import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Shared production Supabase configuration (public publishable key — safe for browser clients)
const SHARED_SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://quumxhnilzfsjefsksli.supabase.co';
const SHARED_SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_wVWZSAYsQnJn3JUqKYrmQw_f9g9gOrZ';

let clientInstance: SupabaseClient | null = null;

export const SupabaseDB = {
  getConfig(): { url: string; key: string } {
    return {
      url: SHARED_SUPABASE_URL,
      key: SHARED_SUPABASE_ANON_KEY,
    };
  },

  isConfigured(): boolean {
    const { url, key } = this.getConfig();
    return Boolean(url && key && url.startsWith('http'));
  },

  getClient(): SupabaseClient | null {
    if (clientInstance) return clientInstance;
    const { url, key } = this.getConfig();
    if (url && key && url.startsWith('http')) {
      try {
        clientInstance = createClient(url, key);
        return clientInstance;
      } catch (e) {
        console.warn('Supabase client init error:', e);
        return null;
      }
    }
    return null;
  },

  async findUserByEmail<T = any>(email: string): Promise<T | null> {
    if (!this.isConfigured()) return null;
    try {
      const client = this.getClient();
      if (!client) return null;
      const { data, error } = await client
        .from('users')
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .maybeSingle();
      if (error) throw error;
      return (data as T) || null;
    } catch (e) {
      console.warn('Supabase user lookup failed:', e);
      return null;
    }
  },

  async logAudit(eventType: string, userEmail: string, details: string): Promise<void> {
    const logEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      event_type: eventType,
      user_email: userEmail || 'System',
      details,
      created_at: new Date().toISOString(),
    };

    if (this.isConfigured()) {
      try {
        const client = this.getClient();
        if (client) {
          await client.from('audit_logs').insert([logEntry]);
        }
      } catch (e) {
        console.warn('Audit log remote sync error:', e);
      }
    }
  },

  async fetchAll<T = any>(table: string): Promise<T[] | null> {
    if (!this.isConfigured()) return null;
    try {
      const client = this.getClient();
      if (!client) return null;
      const { data, error } = await client
        .from(table)
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as T[]) || [];
    } catch (e) {
      console.warn(`Supabase fetch failed for ${table}:`, e);
      return null;
    }
  },

  async insert(table: string, item: any): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      const client = this.getClient();
      if (!client) return false;
      const { error } = await client.from(table).insert([item]);
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn(`Supabase insert failed for ${table}:`, e);
      return false;
    }
  },

  async update(table: string, id: string, updatedFields: any): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      const client = this.getClient();
      if (!client) return false;
      const { error } = await client.from(table).update(updatedFields).eq('id', id);
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn(`Supabase update failed for ${table}:`, e);
      return false;
    }
  },

  async delete(table: string, id: string): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      const client = this.getClient();
      if (!client) return false;
      const { error } = await client.from(table).delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (e) {
      console.warn(`Supabase delete failed for ${table}:`, e);
      return false;
    }
  },
};

export const SupabaseClientManager = {
  async logAudit(eventType: string, userEmail: string, details: string): Promise<void> {
    return SupabaseDB.logAudit(eventType, userEmail, details);
  },
  async insertRecord(table: string, item: any): Promise<boolean> {
    return SupabaseDB.insert(table, item);
  },
  async updateRecord(table: string, id: string, item: any): Promise<boolean> {
    return SupabaseDB.update(table, id, item);
  },
  async deleteRecord(table: string, id: string): Promise<boolean> {
    return SupabaseDB.delete(table, id);
  },
};
