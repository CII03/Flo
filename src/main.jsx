import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import FloFinance from './FloFinance.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FloFinance />
  </StrictMode>,
)
