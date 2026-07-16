import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import MarketPanel from '../components/MarketPanel'
import PortfolioPanel from '../components/PortfolioPanel'

const REFRESH_MS = 60_000

export default function Dashboard() {
  const { user, token, logout } = useAuth()
  const [market, setMarket] = useState(null)
  const [portfolio, setPortfolio] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)
  const [activeTab, setActiveTab] = useState<'portfolio' | 'market'>('portfolio')
  const [trdEnv, setTrdEnv] = useState<'real' | 'paper'>('real')

  const headers = { Authorization: `Bearer ${token}` }

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [mkt, pf] = await Promise.all([
        axios.get('/api/market', { headers }),
        axios.get('/api/portfolio', { headers, params: { trd_env: trdEnv } }),
      ])
      setMarket(mkt.data)
      setPortfolio(pf.data)
      setLastRefresh(new Date())
    } catch (err: any) {
      if (err?.response?.status === 401) logout()
    } finally {
      setLoading(false)
    }
  }, [token, trdEnv])

  useEffect(() => {
    fetchAll()
    const id = setInterval(fetchAll, REFRESH_MS)
    return () => clearInterval(id)
  }, [fetchAll, trdEnv])

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top nav */}
      <header className="border-b border-gray-800 bg-gray-950 sticky top-0 z-10">
        <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg">📈</span>
            <span className="font-semibold text-white hidden sm:block">Trading Assistant</span>
          </div>

          <div className="flex items-center gap-4">
            {lastRefresh && (
              <span className="text-xs text-gray-500 hidden sm:block">
                Updated {lastRefresh.toLocaleTimeString()}
              </span>
            )}

            {/* Real / Paper toggle */}
            <div className="flex items-center bg-gray-900 rounded-lg p-0.5 border border-gray-700">
              <button
                onClick={() => setTrdEnv('real')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  trdEnv === 'real'
                    ? 'bg-green-600 text-white shadow'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Live
              </button>
              <button
                onClick={() => setTrdEnv('paper')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  trdEnv === 'paper'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Paper
              </button>
            </div>

            <button
              onClick={fetchAll}
              disabled={loading}
              className="text-xs text-gray-400 hover:text-white disabled:opacity-40 transition-colors"
            >
              {loading ? 'Refreshing…' : '⟳ Refresh'}
            </button>
            <Link
              to="/settings"
              className="text-xs text-gray-400 hover:text-white transition-colors"
            >
              ⚙ Settings
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 hidden md:block">{user?.email}</span>
              <button
                onClick={logout}
                className="text-xs text-gray-400 hover:text-white transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile tab toggle */}
      <div className="lg:hidden flex border-b border-gray-800 bg-gray-950">
        {(['portfolio', 'market'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
              activeTab === tab
                ? 'text-white border-b-2 border-blue-500'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-6">
        <div className="flex gap-6">
          {/* Left: Market — hidden on mobile unless active tab */}
          <aside className={`w-80 flex-shrink-0 space-y-4 ${activeTab === 'market' ? 'block' : 'hidden'} lg:block`}>
            <MarketPanel data={market} loading={loading} />
          </aside>

          {/* Right: Portfolio */}
          <div className={`flex-1 min-w-0 ${activeTab === 'portfolio' ? 'block' : 'hidden'} lg:block`}>
            <PortfolioPanel data={portfolio} loading={loading} />
          </div>
        </div>
      </main>
    </div>
  )
}
