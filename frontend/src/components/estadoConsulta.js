// Função pura: adapta os estados de useQuery ao componente EstadoDados.
// A página decide se o resultado é vazio: zero pode ser um indicador válido.
export function estadoDaConsulta(consulta, vazio = false) {
  if (consulta.isError) return 'erro'
  // Uma consulta pausada sem dados não é uma lista vazia.
  if (consulta.isPending && consulta.isPaused) return 'pausado'
  if (consulta.isPending) return 'loading'
  return vazio ? 'vazio' : 'sucesso'
}
