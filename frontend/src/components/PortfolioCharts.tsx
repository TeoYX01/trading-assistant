import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, ReferenceLine,
} from 'recharts'

interface Holding {
  symbol: string
  name: string
  qty: number
  avg_cost: number
  current_price: number
  market_value: number
  unrealized_pnl: number
  pnl_pct: number
  currency?: string
}

interface PortfolioData {
  total_value: number
  cash: number
  holdings: Holding[]
}

interface Props {
  data: PortfolioData | null
  loading: boolean
}

const GREEN = '#16a34a'
const RED   = '#dc2626'
const GRAY  = '#6b7280'

// Indicative FX rates → SGD (for pie chart normalisation only)
const FX_TO_SGD: Record<string, number> = { SGD: 1, USD: 1.35, HKD: 0.17 }

const PIE_COLORS = [
  '#3b82f6', '#8b5cf6', '#f59e0b', '#06b6d4',
  '#ec4899', '#10b981', '#f97316', '#a78bfa',
]

function fmt(val: number, currency = 'SGD') {
  return `${val >= 0 ? '+' : ''}${val.toLocaleString('en-SG', {
    style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  })}`
}

function shortSymbol(sym: string) {
  // "US.AAPL" → "AAPL", "SG.D05" → "D05"
  return sym.includes('.') ? sym.split('.').slice(-1)[0] : sym
}

export default function PortfolioCharts({ data, loading }: Props) {
  if (loading || !data) return null
  const { holdings, cash } = data
  if (!holdings || holdings.length === 0) {
    return (
      <div className="text-center text-gray-500 text-sm py-6">
        No holdings to chart.
      </div>
    )
  }

  // ── 1. Donut — allocation in SGD ─────────────────────────────────────────
  const pieData = [
    ...holdings.map(h => ({
      name: shortSymbol(h.symbol),
      fullName: h.name,
      valueSGD: h.market_value * (FX_TO_SGD[h.currency ?? 'SGD'] ?? 1),
      valueLocal: h.market_value,
      currency: h.currency ?? 'SGD',
    })),
    { name: 'Cash', fullName: 'Cash (SGD)', valueSGD: cash, valueLocal: cash, currency: 'SGD' },
  ]

  // ── 2. P&L bar — sorted gain → loss ──────────────────────────────────────
  const pnlData = [...holdings]
    .sort((a, b) => b.unrealized_pnl - a.unrealized_pnl)
    .map(h => ({
      name: shortSymbol(h.symbol),
      pnl: h.unrealized_pnl,
      currency: h.currency ?? 'SGD',
    }))

  // ── 3. Cost vs value — grouped ────────────────────────────────────────────
  const cvData = holdings.map(h => ({
    name: shortSymbol(h.symbol),
    cost: parseFloat((h.avg_cost * h.qty).toFixed(2)),
    value: h.market_value,
    currency: h.currency ?? 'SGD',
    gain: h.market_value >= h.avg_cost * h.qty,
  }))

  return (
    <div className="space-y-4 mb-6">
      {/* Row: donut + P&L side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Donut */}
        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex items-baseline justify-between mb-1">
            <h3 className="text-sm font-semibold text-gray-200">Portfolio Allocation</h3>
            <span className="text-xs text-gray-500">converted to SGD</span>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="valueSGD"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                labelStyle={{ color: '#d1d5db' }}
                formatter={(val: number, _name: string, entry: any) => [
                  `${entry.payload.valueLocal.toLocaleString('en-SG', {
                    style: 'currency', currency: entry.payload.currency,
                    minimumFractionDigits: 2,
                  })} ${entry.payload.currency}`,
                  entry.payload.fullName,
                ]}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                formatter={(val) => <span className="text-xs text-gray-400">{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Unrealized P&L bars */}
        <div className="bg-gray-900 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-gray-200 mb-3">Unrealized P&L by Holding</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={pnlData} layout="vertical" margin={{ left: 8, right: 24 }}>
              <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }}
                tickFormatter={v => v.toLocaleString()} />
              <YAxis type="category" dataKey="name" width={42}
                tick={{ fill: '#d1d5db', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                formatter={(val: number, _: string, entry: any) => [
                  fmt(val, entry.payload.currency) + ' ' + entry.payload.currency,
                  'Unrealized P&L',
                ]}
              />
              <ReferenceLine x={0} stroke="#4b5563" />
              <Bar dataKey="pnl" radius={[0, 3, 3, 0]}>
                {pnlData.map((d, i) => (
                  <Cell key={i} fill={d.pnl >= 0 ? GREEN : RED} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Cost vs Current Value — full width */}
      <div className="bg-gray-900 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">Cost Basis vs Current Value</h3>
        <p className="text-xs text-gray-500 mb-3">Values in each holding's local currency (USD / SGD / HKD)</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={cvData} margin={{ left: 8, right: 8 }}>
            <XAxis dataKey="name" tick={{ fill: '#d1d5db', fontSize: 11 }} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }}
              tickFormatter={v => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 8 }}
              formatter={(val: number, name: string, entry: any) => [
                val.toLocaleString('en-SG', {
                  style: 'currency', currency: entry.payload.currency,
                  minimumFractionDigits: 2,
                }) + ' ' + entry.payload.currency,
                name === 'cost' ? 'Cost Basis' : 'Current Value',
              ]}
            />
            <Legend
              formatter={(val) => (
                <span className="text-xs text-gray-400">
                  {val === 'cost' ? 'Cost Basis' : 'Current Value'}
                </span>
              )}
            />
            <Bar dataKey="cost" fill={GRAY} radius={[3, 3, 0, 0]} />
            <Bar dataKey="value" radius={[3, 3, 0, 0]}>
              {cvData.map((d, i) => (
                <Cell key={i} fill={d.gain ? GREEN : RED} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
