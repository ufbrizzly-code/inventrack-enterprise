import { useState, useEffect } from 'react';
import { supabase } from './supabase';

export function useSupabaseData<T>(tableName: string, tenantId?: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tenantId) return;

    const fetchData = async () => {
      setLoading(true);
      const { data: result, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('tenant_id', tenantId);

      if (error) {
        setError(error.message);
      } else {
        setData(result || []);
      }
      setLoading(false);
    };

    fetchData();

    // Set up real-time subscription
    const channel = supabase
      .channel(`${tableName}-changes`)
      .on('postgres_changes', { event: '*', schema: 'public', table: tableName, filter: `tenant_id=eq.${tenantId}` }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setData((prev) => [...prev, payload.new as T]);
        } else if (payload.eventType === 'DELETE') {
          setData((prev) => prev.filter((item: any) => item.id !== payload.old.id));
        } else if (payload.eventType === 'UPDATE') {
          setData((prev) => prev.map((item: any) => item.id === payload.new.id ? payload.new as T : item));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tableName, tenantId]);

  return { data, loading, error, setData };
}
