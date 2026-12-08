// js/supabase-client.js
const SUPABASE_URL = 'https://fsxllqvasrcyfhosyfkk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzeGxscXZhc3JjeWZob3N5ZmtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MTUzNDksImV4cCI6MjExMjI5MTM0OX0.fZ2jxPbjMkqtGK1ZuIuSCAuajAV9QD4jfEEWEZsqyO0';

// Supabase JS v2 via CDN exposes a global `supabase` object.
// We use supabase.createClient (not a bare createClient) to avoid ReferenceErrors.
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Simple helper to show a message to the user
function showMessage(elementId, message, isError = false) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? '#c0392b' : '#27ae60';
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 5000);
}