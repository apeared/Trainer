import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
<<<<<<< HEAD
import {BrowserRouter, Routes, Route} from "react-router"
import Login from './coach_login/Login.tsx'


createRoot(document.getElementById('root')!).render(
=======
<<<<<<< HEAD

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
=======
import {BrowserRouter, Routes, Route} from "react-router"
import Login from './coach_login/Login.tsx'


createRoot(document.getElementById('root')!).render(
>>>>>>> main
  <BrowserRouter>
    <StrictMode>
      <Routes>
        <Route path="/" element={<App />} />,
        <Route path='/login' element= {<Login />} />
      </Routes>
    </StrictMode>
  </BrowserRouter>,
<<<<<<< HEAD
=======
>>>>>>> 1897166 (backend added1)
>>>>>>> main
)
