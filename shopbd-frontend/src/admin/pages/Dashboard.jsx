import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { adminAPI } from '../../services/api'

const REVENUE = [
  { month:'Oct', revenue:280000 }, { month:'Nov', revenue:340000 }, { month:'Dec', revenue:520000 },
  { month:'Jan', revenue:390000 }, { month:'Feb', revenue:410000 }, { month:'Mar', revenue:480000 },
  { month:'Apr', revenue:482300 },
]
const PIE = [
  { name:'Electronics', value:40, color:'#0F3460' },
  { name:'Fashion',     value:25, color:'#E94560' },
  { name:'Groceries',   value:20, color:'#27AE60' },
  { name:'Others',      value:15, color:'#F39C12' },
]
const RECENT_ORDERS = [
  { id:'ORD-2601', customer:'Mohammad Rahman', items:3,  total:25956, payment:'bKash',    status:'Processing', date:'Apr 2' },
  { id:'ORD-2600', customer:'Nusrat Jahan',    items:1,  total:7200,  payment:'Nagad',     status:'Delivered',  date:'Apr 1' },
  { id:'ORD-2599', customer:'Karim Ahmed',     items:2,  total:3848,  payment:'COD',       status:'Pending',    date:'Apr 1' },
  { id:'ORD-2598', customer:'Fatima Khatun',   items:4,  total:12400, payment:'SSL Card',  status:'Delivered',  date:'Mar 31' },
  { id:'ORD-2597', customer:'Rakib Hossain',   items:1,  total:549,   payment:'bKash',     status:'Cancelled',  date:'Mar 31' },
]
const STATUS_STYLE = { Processing:'badge-blue', Delivered:'badge-green', Pending:'badge-yellow', Cancelled:'badge-red' }

const STATS = [
  { label:'Total Revenue',    value:'৳4,82,300', change:'+12.4%', up:true,  icon:'💰' },
  { label:'Total Orders',     value:'1,248',      change:'+8.2%',  up:true,  icon:'🛒' },
  { label:'Active Customers', value:'3,572',      change:'+5.1%',  up:true,  icon:'👥' },
  { label:'Avg Order Value',  value:'৳3,864',     change:'-2.1%',  up:false, icon:'📈' },
  { label:'Products',         value:'842',        change:'+24',    up:true,  icon:'📦' },
  { label:'Low Stock Items',  value:'14',         change:'!',      up:false, icon:'⚠️' },
  { label:'Pending Orders',   value:'47',         change:'Today',  up:null,  icon:'⏳' },
  { label:'Today Revenue',    value:'৳28,400',    change:'Live',   up:true,  icon:'📅' },
]

export default function Dashboard() {
  const { data } = useQuery({ queryKey:['admin-dashboard'], queryFn:() => adminAPI.dashboard().then(r=>r.data.data).catch(()=>null) })

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STATS.map(s => (
          <div key={s.label} className="card p-4">
            <div className="flex items-start justify-between mb-2">
              <span className="text-gray-400 text-xs">{s.label}</span>
              <span className="text-lg">{s.icon}</span>
            </div>
            <p className="text-xl font-bold text-gray-800">{s.value}</p>
            <p className={`text-xs mt-1 font-medium ${s.up === true ? 'text-green-600' : s.up === false ? 'text-red-500' : 'text-gray-400'}`}>
              {s.up === true ? '↑' : s.up === false ? '↓' : ''} {s.change} vs last month
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Revenue Bar Chart */}
        <div className="card p-4 md:col-span-2">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Monthly Revenue (৳)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={REVENUE} margin={{ top:0, right:0, left:0, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} tickFormatter={v => `৳${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={v => [`৳${v.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#0F3460" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Orders by Category</h3>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={PIE} cx="50%" cy="50%" outerRadius={60} dataKey="value">
                {PIE.map(e => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={v => [`${v}%`]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {PIE.map(e => (
              <div key={e.name} className="flex items-center gap-2 text-xs text-gray-600">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{background:e.color}}/>
                <span className="flex-1">{e.name}</span>
                <span className="font-medium">{e.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700">Recent Orders</h3>
          <div className="flex gap-2">
            {['All','Pending','Processing','Delivered'].map(f => (
              <button key={f} className={`text-xs px-3 py-1 rounded-lg border transition-colors ${f==='All'?'bg-primary text-white border-primary':'border-gray-200 text-gray-600 hover:border-gray-300'}`}>{f}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {['Order ID','Customer','Items','Total','Payment','Status','Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {RECENT_ORDERS.map(o => (
                <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-primary font-medium text-xs">{o.id}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{o.customer}</td>
                  <td className="px-4 py-3 text-gray-500 text-center">{o.items}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800">৳{o.total.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{o.payment}</td>
                  <td className="px-4 py-3"><span className={STATUS_STYLE[o.status]}>{o.status}</span></td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{o.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
