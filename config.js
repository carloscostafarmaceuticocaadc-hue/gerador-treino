// Configuração do Supabase (Project Settings > API no painel do Supabase).
// A "anon public key" foi feita para ficar no site: o acesso aos dados é protegido pelas regras do schema.sql.
// NUNCA coloque aqui a "service_role key".
window.SUPABASE_CONFIG = {
  url: "https://fsbokjeiyippjsdxlviy.supabase.co",
  anonKey: "sb_publishable_XB47zq0cvE96WwV0h5dP_w_5A6RO7Gv"   // chave publicável (pública)
};
