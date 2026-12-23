// Configuração do Supabase (Project Settings > API no painel do Supabase).
// A "anon public key" foi feita para ficar no site: o acesso aos dados é protegido pelas regras do schema.sql.
// NUNCA coloque aqui a "service_role key".
window.SUPABASE_CONFIG = {
  url: "",      // ex.: "https://abcdefgh.supabase.co"
  anonKey: ""   // ex.: "eyJhbGciOi..."
};
