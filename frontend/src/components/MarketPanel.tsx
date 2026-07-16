import SectorChart from './SectorChart'

interface Index { name: string; price: number; change: number; change_pct: number }
interface Quote { symbol: string; name: string; price: number; change: number; change_pct: number; volume: number }
interface Sector { sector: string; change_pct: number }

interface MarketData {
  indices: Index[]
  watchlist: Quote[]
  sector_performance: Sector[]
  ai_summary: string
  is_mock: boolean
}

function pct(v: number) {
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`
}

function fmt(v: number) {
  return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function MarketPanel({ data, loading }: { data: MarketData | null; loading: boolean }) {
  if (loading && !data) {
    return (
      <div className="space-y-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-20 bg-gray-800 rounded-xl" />
        ))}
      </div>
    )
  }
  if (!data) return null

  return (
    <div className="space-y-4">
      {/* Indices */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <h3 className="text-sm font-medium text-gray-400 mb-3">Market Indices</h3>
        <div className="space-y-3">
          {data.indices.map(idx => (
            <div key={idx.name} className="flex justify-between items-center">
              <span className="text-sm text-gray-300">{idx.name}</span>
              <div className="text-right">
                <div className="text-sm font-medium">{fmt(idx.price)}</div>
                <div className={`text-xs ${idx.change_pct >= 0 ? 'gain' : 'loss'}`}>{pct(idx.change_pct)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Summary */}
      {data.ai_summary && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">AI Summary</span>
            {data.is_mock && <span className="text-xs text-gray-500">Mock data</span>}
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{data.ai_summary}</p>
        </div>
      )}

      {/* Watchlist */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-800">
          <h3 className="text-sm font-medium text-gray-400">Watchlist</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-500 border-b border-gray-800">
              <th className="text-left px-4 py-2">Symbol</th>
              <th className="text-right px-4 py-2">Price</th>
              <th className="text-right px-4 py-2">Change</th>
            </tr>
          </thead>
          <tbody>
            {data.watchlist.map(q => (
              <tr key={q.symbol} className="border-b border-gray-800/50 hover:bg-gray-800/40 transition-colors">
                <td className="px-4 py-2.5">
                  <div className="font-medium text-white">{q.name}</div>
                  <div className="text-xs text-gray-500">{q.symbol.replace('.US', '')}</div>
                </td>
                <td className="px-4 py-2.5 text-right font-mono">${fmt(q.price)}</td>
                <td className={`px-4 py-2.5 text-right font-mono ${q.change_pct >= 0 ? 'gain' : 'loss'}`}>
                  {pct(q.change_pct)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Sector Chart */}
      <SectorChart sectors={data.sector_performance} />
    </div>
  )
}
