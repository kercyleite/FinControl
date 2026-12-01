import { useState } from 'react'
import { verificarConfiguracao } from './services/configuracaoService.js'

// Componente técnico temporário, apenas para validar a instalação.
// Não é uma tela de negócio; será substituído nas próximas etapas.
export default function App() {
  // State: guarda o resultado do diagnóstico e provoca nova renderização.
  const [resultado, setResultado] = useState(null)

  function testar() {
    try {
      verificarConfiguracao()
      setResultado({ ok: true, mensagem: 'Cliente Supabase inicializado. A conexão remota ainda precisa ser testada.' })
    } catch (error) {
      setResultado({ ok: false, mensagem: error.message })
    }
  }

  return (
    <main className="min-h-screen bg-fin-fundo px-6 py-16 text-fin-texto sm:py-24">
      <section className="mx-auto max-w-xl space-y-5" aria-labelledby="titulo">
        <p className="text-sm font-semibold text-fin-primaria">FinControl · Etapa 2</p>
        <h1 id="titulo" className="text-3xl font-bold tracking-tight sm:text-4xl">Frontend inicial</h1>
        <p className="leading-relaxed text-fin-secundario">
          React, Vite e Tailwind CSS estão carregados. Confira a configuração local do Supabase.
        </p>
        <button type="button" onClick={testar}
          className="rounded-md bg-fin-primaria px-5 py-3 font-semibold text-white hover:bg-[#105640] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fin-primaria">
          Verificar configuração
        </button>
        {/* Renderização condicional: resultado aparece depois do clique. */}
        <div role="status" aria-live="polite">
          {resultado && (
            <p className={`rounded-md border bg-white p-4 ${resultado.ok ? 'border-fin-primaria text-fin-primaria' : 'border-fin-erro text-fin-erro'}`}>
              <strong>{resultado.ok ? 'Sucesso local: ' : 'Erro de configuração: '}</strong>
              {resultado.mensagem}
            </p>
          )}
        </div>
        <p className="text-sm text-fin-secundario">Diagnóstico temporário. Login, rotas e dados serão implementados nas próximas etapas.</p>
      </section>
    </main>
  )
}
