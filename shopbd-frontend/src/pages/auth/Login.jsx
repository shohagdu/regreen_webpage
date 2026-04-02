import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authAPI } from '../../services/api'
import { useAuthStore } from '../../store/useStore'
import toast from 'react-hot-toast'

export function Login() {
  const [form, setForm] = useState({ email:'', password:'' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      setAuth(res.data.token, res.data.user)
      toast.success('Welcome back!')
      navigate(params.get('redirect') || '/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold text-primary">Shop<span className="text-accent">BD</span></Link>
          <p className="text-gray-500 text-sm mt-2">Sign in to your account</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Email Address</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email:e.target.value})}
                className="input-field" placeholder="your@email.com" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs font-medium text-gray-600">Password</label>
                <a href="#" className="text-xs text-primary hover:underline">Forgot password?</a>
              </div>
              <input type="password" required value={form.password} onChange={e => setForm({...form, password:e.target.value})}
                className="input-field" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="btn-accent w-full py-3 text-sm font-semibold disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account? <Link to="/register" className="text-primary font-medium hover:underline">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export function Register() {
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', password_confirmation:'' })
  const [loading, setLoading] = useState(false)
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.password_confirmation) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      const res = await authAPI.register(form)
      setAuth(res.data.token, res.data.user)
      toast.success('Account created successfully!')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold text-primary">Shop<span className="text-accent">BD</span></Link>
          <p className="text-gray-500 text-sm mt-2">Create your account</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label:'Full Name', key:'name', type:'text', placeholder:'Your full name' },
              { label:'Email Address', key:'email', type:'email', placeholder:'your@email.com' },
              { label:'Phone Number', key:'phone', type:'tel', placeholder:'+880 1XXXXXXXXX' },
              { label:'Password', key:'password', type:'password', placeholder:'Min 8 characters' },
              { label:'Confirm Password', key:'password_confirmation', type:'password', placeholder:'Re-enter password' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-xs font-medium text-gray-600 mb-1 block">{f.label}</label>
                <input type={f.type} required value={form[f.key]} onChange={e => setForm({...form, [f.key]:e.target.value})}
                  className="input-field" placeholder={f.placeholder} />
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-accent w-full py-3 text-sm font-semibold disabled:opacity-60">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
