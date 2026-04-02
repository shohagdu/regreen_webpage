import { Link } from 'react-router-dom'

const payments = ['bKash', 'Nagad', 'Upay', 'Visa', 'Mastercard', 'COD']

export default function Footer() {
  return (
    <footer className="bg-primary text-muted mt-8">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="text-xl font-bold text-white mb-3">Shop<span className="text-accent">BD</span></div>
          <p className="text-xs leading-relaxed mb-4">Bangladesh's trusted online shopping destination. Authentic products, best prices, fast delivery.</p>
          <div className="text-xs space-y-1">
            <div>📍 Tejgaon, Dhaka-1208</div>
            <div>📞 +880 9613-444455</div>
            <div>✉️ support@shopbd.com</div>
          </div>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-3">ShopBD</h3>
          <ul className="space-y-2 text-xs">
            {['About Us','Careers','Blog','Affiliate Program','Sell on ShopBD'].map(l => (
              <li key={l}><Link to="#" className="hover:text-white transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-3">Customer Care</h3>
          <ul className="space-y-2 text-xs">
            {['Help Center','Return & Refund','Privacy Policy','Terms & Conditions','Warranty Policy','EMI Policy'].map(l => (
              <li key={l}><Link to="#" className="hover:text-white transition-colors">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-white font-semibold text-sm mb-3">Download App</h3>
          <div className="space-y-2 mb-4">
            <a href="#" className="flex items-center gap-2 bg-navy border border-gray-600 rounded-lg px-3 py-2 hover:border-muted transition-colors">
              <span className="text-lg">🤖</span><div><div className="text-xs text-gray-400">GET IT ON</div><div className="text-white text-sm font-medium">Google Play</div></div>
            </a>
            <a href="#" className="flex items-center gap-2 bg-navy border border-gray-600 rounded-lg px-3 py-2 hover:border-muted transition-colors">
              <span className="text-lg">🍎</span><div><div className="text-xs text-gray-400">Download on</div><div className="text-white text-sm font-medium">App Store</div></div>
            </a>
          </div>
          <h3 className="text-white font-semibold text-sm mb-2">We Accept</h3>
          <div className="flex flex-wrap gap-1.5">
            {payments.map(p => <span key={p} className="bg-white text-primary text-xs font-semibold px-2 py-0.5 rounded">{p}</span>)}
          </div>
        </div>
      </div>
      <div className="border-t border-navy text-center text-xs py-4">
        © 2026 ShopBD. All rights reserved.
      </div>
    </footer>
  )
}
