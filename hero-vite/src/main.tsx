/// <reference types="vite/client" />

import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

const scrollPreview = import.meta.env.DEV && new URLSearchParams(location.search).get('layout') === 'scroll'

createRoot(document.getElementById('root')!).render(<App scrollPreview={scrollPreview} />)
