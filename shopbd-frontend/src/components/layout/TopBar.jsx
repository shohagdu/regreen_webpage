import { Link } from 'react-router-dom'

export default function TopBar() {
  return (
    <div className="bg-primary text-muted text-xs py-1.5 px-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <span>📦 Free delivery on orders above ৳500</span>
        <div className="flex gap-4">
          <span>9 AM – 9 PM Daily</span>
          <span>📞 +880 9613 444455</span>
          <Link to="/track" className="hover:text-white transition-colors">Track Order</Link>
          <Link to="/admin/login" className="hover:text-white transition-colors">Seller Portal</Link>
        </div>
      </div>
    </div>
  )
}
