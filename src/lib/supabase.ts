import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { STORAGE_KEYS } from './constants';

let clientInstance: SupabaseClient | null = null;

export const SupabaseDB = {
  getConfig(): { url: string; key: string } {
    if (typeof window === 'undefined') {
      return {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
        key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
      };
    }
    const url = localStorage.getItem(STORAGE_KEYS.SUPABASE_URL) || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const key = localStorage.getItem(STORAGE_KEYS.SUPABASE_KEY) || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    return { url, key };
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

  saveConfig(url: string, key: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.SUPABASE_URL, url.trim());
      localStorage.setItem(STORAGE_KEYS.SUPABASE_KEY, key.trim());
      clientInstance = null; // Reset cached client
    }
  },

  async testConnection(url: string, key: string): Promise<{ success: boolean; message: string }> {
    try {
      const client = createClient(url.trim(), key.trim());
      const { data, error } = await client.from('company_domains').select('*').limit(1);
      if (error && error.code !== 'PGRST116') {
        return { success: false, message: error.message || 'Database connection error' };
      }
      return { success: true, message: 'Connected to Supabase PostgreSQL database successfully!' };
    } catch (e: any) {
      return { success: false, message: e.message || 'Network error connecting to Supabase endpoint.' };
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
      const { data, error } = await client.from(table).select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data as T[];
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
  getStoredConfig(): { url: string; anonKey: string } {
    const cfg = SupabaseDB.getConfig();
    return { url: cfg.url, anonKey: cfg.key };
  },
  setStoredConfig(url: string, key: string): void {
    SupabaseDB.saveConfig(url, key);
  },
  async testConnection(url?: string, key?: string): Promise<{ success: boolean; message: string }> {
    const cfg = SupabaseDB.getConfig();
    return SupabaseDB.testConnection(url || cfg.url, key || cfg.key);
  },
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


