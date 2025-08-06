import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

// --- CONFIGURACIÓN DE SUPABASE ---
// Reemplaza los siguientes valores con los de TU PROPIO proyecto en Supabase.

const supabaseUrl = 'https://akwmpguxrjtqtcjjoqma.supabase.co'; // <-- PEGA TU URL AQUÍ
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFrd21wZ3V4cmp0cXRjampvcW1hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1MTM3NTEsImV4cCI6MjA3MDA4OTc1MX0.Q-3RmUGd0zRNmASnBrOo8BWD9ONa13btzZ5fWRraBvk'; // <-- PEGA TU LLAVE "ANON PUBLIC" AQUÍ

// --- Exportar el cliente de Supabase ---
// Esta línea crea la conexión y la exporta para que otros archivos (auth.js, main.js) puedan usarla.
export const supabase = createClient(supabaseUrl, supabaseKey);