import { createRoot } from 'react-dom/client'

// Base/Global styles - ONLY KEEP THIS
import './index.css'

// App component
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <App />
)