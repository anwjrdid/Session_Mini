import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://xsakghwsfqtzqrcemomm.supabase.co"; // 본인 프로젝트 URL 입력
const SUPABASE_ANON_KEY = "sb_publishable_P02waAltXW7gYlEO5CHIqg_9T3uUTIW"; // 본인 ANON API KEY 입력

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);