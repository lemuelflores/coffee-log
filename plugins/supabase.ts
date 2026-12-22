import { type SupabaseClient, createClient } from "@supabase/supabase-js";

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public;

  const supabase = createClient(
    config.supabaseUrl as string,
    config.supabaseAnonKey as string,
  );

  return {
    provide: {
      supabase,
    },
  };
});
