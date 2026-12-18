import { useEffect, useState } from 'react'
import { fetchPanel, usingMock } from './api.js'

// Busca os dados do painel e atualiza a cada `intervalMs`.
export default function useAdminData(intervalMs = 10000) {
  const [state, setState] = useState({
    dashboard: null,
    finance: null,
    auditorium: null,
    errors: {},
    atualizadoEm: null,
    source: usingMock ? 'simulado' : 'api',
  })

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const next = await fetchPanel()
        if (!alive) return
        // mantém o último valor bom de uma rota que falhou nesta rodada
        setState((s) => ({
          ...s,
          dashboard: next.dashboard ?? s.dashboard,
          finance: next.finance ?? s.finance,
          auditorium: 'auditorium' in next ? next.auditorium : s.auditorium,
          errors: next.errors,
          atualizadoEm: new Date(),
        }))
      } catch (err) {
        if (alive) setState((s) => ({ ...s, errors: { geral: err.message } }))
      }
    }
    load()
    const id = setInterval(load, intervalMs)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [intervalMs])

  return state
}
