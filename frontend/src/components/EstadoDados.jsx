import Icone from './Icone.jsx'

// Props e renderização condicional: as páginas escolhem o estado da consulta.
// Não consulta o Supabase; o refetch é recebido da página por tentarNovamente.
export default function EstadoDados({ estado, tituloVazio = 'Nenhum registro encontrado', descricaoVazio = 'Os registros aparecerão aqui quando estiverem disponíveis.', acaoVazio, mensagemErro = 'Não foi possível carregar os dados. Verifique sua conexão e tente novamente.', tentarNovamente, children }) {
  if (estado === 'loading') return <div role="status" className="flex items-center gap-3 rounded-lg border border-[#cbd7d1] bg-white p-5 text-fin-secundario">
    <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-[#cbd7d1] border-t-fin-primaria motion-safe:animate-spin" />
    Carregando dados…
  </div>
  if (estado === 'erro') return <div className="rounded-lg border border-[#dfb9b9] bg-white p-5 sm:p-6">
    <div role="alert" className="flex items-start gap-3 text-fin-erro">
      <Icone nome="erro" />
      <p className="min-w-0 wrap-anywhere">{mensagemErro}</p>
    </div>
    {tentarNovamente && <button type="button" onClick={tentarNovamente} className="mt-4 min-h-11 rounded-md bg-fin-primaria px-4 py-2 font-semibold text-white hover:bg-[#10523f]">Tentar novamente</button>}
  </div>
  if (estado === 'vazio') return <div className="rounded-lg border border-[#cbd7d1] bg-white p-6 sm:p-8">
    <Icone nome="info" className="size-7 text-fin-primaria" />
    <p className="mt-3 font-semibold">{tituloVazio}</p>
    <p className="mt-2 wrap-anywhere text-sm leading-relaxed text-fin-secundario">{descricaoVazio}</p>
    {acaoVazio && <div className="mt-4">{acaoVazio}</div>}
  </div>
  // Sucesso de leitura: exibe o conteúdo real, sem alerta repetitivo.
  if (estado === 'sucesso') return children
  return null
}
