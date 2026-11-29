import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Control from './pages/Control'
import Dashboard from './pages/Dashboard'
import Phone, { PhonePicker } from './pages/Phone'
import PrintCard from './pages/PrintCard'
import Join from './pages/Join'
import Welcome from './pages/Welcome'
import Room from './pages/Room'
import Attack from './pages/Attack'
import Town from './pages/Town'
import Versus from './pages/Versus'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/room" element={<Room />} />
        <Route path="/attack" element={<Attack />} />
        <Route path="/town" element={<Town />} />
        <Route path="/versus" element={<Versus />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/control" element={<Control />} />
        <Route path="/phone" element={<PhonePicker />} />
        <Route path="/phone/:id" element={<Phone />} />
        <Route path="/print/block/:id" element={<PrintCard />} />
        <Route path="/join" element={<Join />} />
      </Routes>
    </BrowserRouter>
  )
}
