import { useState } from 'react'
import PortfolioCharts from './PortfolioCharts'

interface Holding {
  symbol: string
  name: string
  qty: number
  avg_cost: number
  current_price: number
  market_value: number
  unrealized_pnl: number
  pnl_pct: number
}

interface PortfolioData {
  total_value: number
  day_pnl: number
  day_pnl_pct: number
  total_pnl: number
  total_pnl_pct: number
  cash: number
  holdings: Holding[]
  ai_insight: string
  is_mock: boolean
}

type SortKey = 'name' | 'market_value' | 'unrealized_pnl' | 'pnl_pct'

function fmt(v: number) {
  return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function pct(v: number) {
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`
}

function StatCard({ label, value, sub, positive }: { label: string; value: string; sub?: string; positive?: boolean }) {
  const color = positive === undefined ? 'text-white' : positive ? 'text-green-400' : 'text-red-400'
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-xl font-semibold ${color}`}>{value}</div>
      {sub && <div className={`text-xs mt-0.5 ${color}`}>{sub}</div>}
    </div>
  )
}

export default function PortfolioPanel({ data, loading }: { data: PortfolioData | null; loading: boolean }) {
  const [sortKey, setSortKey] = useState<SortKey>('market_value')
  const [sortAsc, setSortAsc] = useState(false)

  if (loading && !data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-gray-800 rounded-xl" />)}
        </div>
        <div className="h-64 bg-gray-800 rounded-xl" />
      </div>
    )
  }
  if (!data) return null

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc(a => !a)
    else { setSortKey(key); setSortAsc(false) }
  }

  const sorted = [...data.holdings].sort((a, b) => {
    const av = sortKey === 'name' ? a.name : a[sortKey]
    const bv = sortKey === 'name' ? b.name : b[sortKey]
    if (av < bv) return sortAsc ? -1 : 1
    if (av > bv) return sortAsc ? 1 : -1
    return 0
  })

  const SortTh = ({ k, label }: { k: SortKey; label: string }) => (
    <th
      className="text-right px-4 py-2 cursor-pointer hover:text-gray-300 select-none"
      onClick={() => toggleSort(k)}
    >
      {label} {sortKey === k ? (sortAsc ? '↑' : '↓') : ''}
    </th>
  )

  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Portfolio Value" value={`$${fmt(data.total_value)}`} />
        <StatCard label="Cash" value={`$${fmt(data.cash)}`} />
        <StatCard
          label="Today's P&L"
          value={`${data.day_pnl >= 0 ? '+' : ''}$${fmt(Math.abs(data.day_pnl))}`}
          sub={pct(data.day_pnl_pct)}
          positive={data.day_pnl >= 0}
        />
        <StatCard
          label="Total Unrealized P&L"
          value={`${data.total_pnl >= 0 ? '+' : ''}$${fmt(Math.abs(data.total_pnl))}`}
          sub={pct(data.total_pnl_pct)}
          positive={data.total_pnl >= 0}
        />
      </div>

      {/* AI Insight */}
      {data.ai_insight && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">AI Insight</span>
            {data.is_mock && <span className="text-xs text-gray-500">Mock data</span>}
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{data.ai_insight}</p>
        </div>
      )}

      {/* Charts */}
      <PortfolioCharts data={data} loading={loading} />

      {/* Holdings table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-800">
          <h3 className="text-sm font-medium text-gray-400">Holdings ({data.holdings.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-gray-500 border-b border-gray-800">
                <th
                  className="text-left px-4 py-2 cursor-pointer hover:text-gray-300 select-none"
                  onClick={() => toggleSort('name')}
                >
                  Stock {sortKey === 'name' ? (sortAsc ? '↑' : '↓') : ''}
                </th>
                <th className="text-right px-4 py-2">Qty</th>
                <th className="text-right px-4 py-2">Avg Cost</th>
                <th className="text-right px-4 py-2">Price</th>
                <SortTh k="market_value" label="Value" />
                <SortTh k="unrealized_pnl" label="P&L" />
                <SortTh k="pnl_pct" label="%" />
              </tr>
            </thead>
            <tbody>
              {sorted.map(h => (
                <tr key={h.symbol} className="border-b border-gray-800/50 hover:bg-gray-800/40 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{h.name}</div>
                    <div className="text-xs text-gray-500">{h.symbol.replace('.US', '')}</div>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-300">{h.qty}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400">${fmt(h.avg_cost)}</td>
                  <td className="px-4 py-3 text-right font-mono">${fmt(h.current_price)}</td>
                  <td className="px-4 py-3 text-right font-mono">${fmt(h.market_value)}</td>
                  <td className={`px-4 py-3 text-right font-mono ${h.unrealized_pnl >= 0 ? 'gain' : 'loss'}`}>
                    {h.unrealized_pnl >= 0 ? '+' : ''}${fmt(Math.abs(h.unrealized_pnl))}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono ${h.pnl_pct >= 0 ? 'gain' : 'loss'}`}>
                    {pct(h.pnl_pct)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
