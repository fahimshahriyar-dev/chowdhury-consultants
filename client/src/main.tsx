import { StrictMode, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import './style.css'
import Home from './pages/Client/Home/Home'
import About from './pages/Client/About'
import Work from './pages/Client/Work'
import Profile from './pages/Client/Clients'
import Appointment from './pages/Client/Appointment'
import Services from './pages/Client/Services'
import SignUp from './pages/Admin/SignUp'
import SignIn from './pages/Admin/SignIn'
import ProfilePage from './pages/Admin/Profile'
import TeamManagement from './pages/Admin/TeamManagement'
import Hero from './pages/Admin/Hero'
import AdminWork from './pages/Admin/Work'
import AdminAbout from './pages/Admin/About'
import AdminServices from './pages/Admin/Services'
import Clients from './pages/Admin/Clients'
import Contact from './pages/Admin/Contact'
import Meetings from './pages/Admin/Meetings'

const ScrollToTop = () => {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/companies" element={<Home />} />
        <Route path="/companies/:id" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/clients" element={<Profile />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/appointment" element={<Appointment />} />
        <Route path="/admin/signup" element={<SignUp />} />
        <Route path="/admin/signin" element={<SignIn />} />
        <Route path="/admin/profile" element={<ProfilePage />} />
        <Route path="/admin/hero" element={<Hero />} />
        <Route path="/admin/works" element={<AdminWork />} />
        <Route path="/admin/about" element={<AdminAbout />} />
        <Route path="/admin/services" element={<AdminServices />} />
        <Route path="/admin/clients" element={<Clients />} />
        <Route path="/admin/contact" element={<Contact />} />
        <Route path="/admin/meetings" element={<Meetings />} />
        <Route path="/admin/team-management" element={<TeamManagement />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

