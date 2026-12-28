import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Solo datos públicos: nunca agregar aquí SUPABASE_ a secas, porque incluiría las llaves secretas.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_SUPABASE_'], plugins: [react(), tailwindcss()] })
