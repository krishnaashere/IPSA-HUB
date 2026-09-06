import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://zwfjeygmcbvuheeoabnh.supabase.co";

const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_--5WNyy-eFz9wTxLFAwTTA_BvSFHyxV";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);