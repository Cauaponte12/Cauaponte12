import { useEffect, useState } from 'react'
import { fetchAuditorio, fetchSalas, usingMock } from './api.js'

// Busca os dados do painel e atualiza a cada `intervalMs`.
export default function useAdminData(intervalMs = 10000) {
  const [state, setState] = useState({
    auditorio: null,
    salas: null,
    atualizadoEm: null,
    error: null,
    source: usingMock ? 'simulado' : 'api',
  })

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const [auditorio, resumo] = await Promise.all([fetchAuditorio(), fetchSalas()])
        if (!alive) return
        setState((s) => ({
          ...s,
          auditorio,
          salas: resumo.salas,
          atualizadoEm: new Date(),
          error: null,
        }))
      } catch (err) {
        // mantém os últimos dados na tela e mostra o erro
        if (alive) setState((s) => ({ ...s, error: err.message }))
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
