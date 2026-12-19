import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config";

export type PlanState = {
  done: Record<string, boolean>;
  notes: Record<string, string>;
  week: number;
};

export const syncReady = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;
if (syncReady) {
  client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

export function newSyncCode(): string {
  // 去掉容易混淆的 0/O/1/I/L
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 10; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
    if (i === 4) code += "-";
  }
  return code;
}

export async function pullState(
  syncCode: string
): Promise<{ state: PlanState; updated_at: number } | null> {
  if (!client) return null;
  const { data, error } = await client
    .from("plan_states")
    .select("state, updated_at")
    .eq("sync_code", syncCode)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { state: data.state as PlanState, updated_at: Date.parse(data.updated_at) };
}

export async function pushState(
  syncCode: string,
  state: PlanState,
  updatedAt: number
): Promise<void> {
  if (!client) return;
  const { error } = await client.from("plan_states").upsert({
    sync_code: syncCode,
    state,
    updated_at: new Date(updatedAt).toISOString(),
  });
  if (error) throw error;
}
