import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

// Keep the existing result shape for every study tool, without automatic retries.
export async function invokeBibleAI(_name: 'bible-ai', options: { body: Record<string, unknown> }) {
  const language = options.body.language === 'pt' ? 'pt' : 'en';
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    const error = new Error(language === 'pt' ? 'Entre na sua conta para usar os estudos com IA.' : 'Please sign in to use AI study tools.');
    toast({ description: error.message, variant: 'destructive' });
    return { data: null, error };
  }
  const result = await supabase.functions.invoke(_name, {
    ...options,
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  if (result.error) {
    const response = result.error.context;
    if (response instanceof Response && (response.status === 429 || response.status === 401)) {
      const payload = await response.clone().json().catch(() => null);
      const message = payload?.error || (language === 'pt' ? 'Entre novamente na sua conta e tente outra vez.' : 'Please sign in again and try once more.');
      const error = new Error(message);
      toast({ description: message, variant: 'destructive' });
      return { data: null, error };
    }
  }
  return result;
}