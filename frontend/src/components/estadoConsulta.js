// Função pura: adapta os estados de useQuery ao componente EstadoDados.
// A página decide se o resultado é vazio: zero pode ser um indicador válido.
export function estadoDaConsulta(consulta, vazio = false) {
  if (consulta.isPending) return 'loading'
  if (consulta.isError) return 'erro'
  return vazio ? 'vazio' : 'sucesso'
}
