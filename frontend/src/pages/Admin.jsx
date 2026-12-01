import CabecalhoPagina from '../components/CabecalhoPagina.jsx'
import Icone from '../components/Icone.jsx'

// Somente os três indicadores agregados previstos na matriz de permissões.
const indicadores = ['Usuários comuns', 'Despesas registradas', 'Orçamentos cadastrados']

export default function Admin() {
  return <section aria-labelledby="titulo-pagina">
    <CabecalhoPagina titulo="Indicadores gerais" descricao="Acompanhe a utilização da plataforma sem consultar informações financeiras individuais." />
    <section aria-labelledby="contagens" className="mt-7">
      <h2 id="contagens" className="text-lg font-semibold">Utilização do FinControl</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-3">
        {indicadores.map(nome => <div key={nome} className="min-w-0 rounded-lg border border-[#cbd7d1] bg-white p-5">
          <dt className="text-sm text-fin-secundario">{nome}</dt>
          <dd className="mt-3 text-lg font-semibold">Não disponível</dd>
        </div>)}
      </dl>
      <div className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-fin-secundario">
        <Icone nome="info" className="size-5 text-fin-primaria" />
        <p>Os indicadores reais serão obtidos pela função administrativa na etapa 9. Nenhum registro individual será exibido aqui.</p>
      </div>
    </section>
  </section>
}
