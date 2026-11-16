import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './lib/auth'
import { BahasaProvider } from './lib/bahasa'
// Arc dulu, lalu index.css: nama token yang sama (--background, --accent, --border)
// tetap memakai nilai shadcn sehingga tampilan halaman yang sudah ada tidak berubah.
import '@/components/arc/foundation.css'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <BahasaProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BahasaProvider>
    </BrowserRouter>
  </StrictMode>,
)
