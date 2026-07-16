import { useState, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function SettingsPage() {
  const { user, token } = useAuth()
  const [host, setHost] = useState(user?.futu_host ?? '127.0.0.1')
  const [port, setPort] = useState(String(user?.futu_port ?? 11111))
  const [status, setStatus] = useState<'idle' | 'saving' | 'testing' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const headers = { Authorization: `Bearer ${token}` }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    setStatus('saving')
    try {
      await axios.put('/api/me/futu', { futu_host: host, futu_port: Number(port) }, { headers })
      setStatus('ok')
      setMessage('Settings saved.')
    } catch {
      setStatus('error')
      setMessage('Failed to save settings.')
    }
  }

  async function handleTest() {
    setStatus('testing')
    setMessage('')
    try {
      const res = await axios.get('/api/me/futu/test', { headers })
      if (res.data.connected) {
        setStatus('ok')
        setMessage(`Connected to OpenD at ${res.data.host}:${res.data.port}`)
      } else {
        setStatus('error')
        setMessage(`Could not reach OpenD at ${res.data.host}:${res.data.port}. Make sure OpenD is running.`)
      }
    } catch {
      setStatus('error')
      setMessage('Connection test failed.')
    }
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link to="/" className="text-gray-400 hover:text-white text-sm">← Dashboard</Link>
        </div>

        <h1 className="text-xl font-semibold mb-1">Settings</h1>
        <p className="text-gray-400 text-sm mb-6">Connect your Futu / Moo Moo account via OpenD</p>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-sm text-blue-300">
            <strong>How to connect:</strong> Download and run Futu OpenD from{' '}
            <span className="font-mono">futubull.com/api</span>, log in with your Moo Moo account,
            then enter the host and port below.
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-sm text-gray-400 mb-1">OpenD Host</label>
                <input
                  type="text"
                  value={host}
                  onChange={e => setHost(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 font-mono"
                  placeholder="127.0.0.1"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Port</label>
                <input
                  type="number"
                  value={port}
                  onChange={e => setPort(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 font-mono"
                  placeholder="11111"
                />
              </div>
            </div>

            {message && (
              <div className={`text-sm rounded-lg px-3 py-2 ${
                status === 'ok'
                  ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {message}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleTest}
                disabled={status === 'testing' || status === 'saving'}
                className="flex-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded-lg py-2 text-sm font-medium transition-colors"
              >
                {status === 'testing' ? 'Testing…' : 'Test connection'}
              </button>
              <button
                type="submit"
                disabled={status === 'saving' || status === 'testing'}
                className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg py-2 text-sm font-medium transition-colors"
              >
                {status === 'saving' ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-6 bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-sm font-medium mb-3 text-gray-300">Account</h2>
          <p className="text-sm text-gray-400">Signed in as <span className="text-white">{user?.email}</span></p>
        </div>
      </div>
    </div>
  )
}
