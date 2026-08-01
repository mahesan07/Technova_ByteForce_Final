import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './App.css'
import App from './App.jsx'
import { SessionProvider } from './context/SessionContext'
import { ToastProvider } from './context/ToastContext'
import { TeacherCourseProvider } from './context/TeacherCourseContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <ToastProvider>
          <TeacherCourseProvider>
            <App />
          </TeacherCourseProvider>
        </ToastProvider>
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
)
