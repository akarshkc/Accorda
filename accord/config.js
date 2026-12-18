// Accord settings. Fill in the two Supabase values to turn on email sign-in.
// Supabase > Project Settings > API: "Project URL" and the "anon public" key.
// The anon key is meant to be public; the database rules in supabase.sql protect each person's data.
window.ACCORD_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: '',
  apiBase: '/api/ourscent'
};
