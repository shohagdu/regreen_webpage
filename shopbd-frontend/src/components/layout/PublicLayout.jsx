import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 overflow-x-hidden">
      <Navbar />
      {/* offset for fixed header: topbar(28) + mainbar(64) + catstrip(40) ≈ 132px */}
      <main className="flex-1 pt-[132px] md:pt-[132px]">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}