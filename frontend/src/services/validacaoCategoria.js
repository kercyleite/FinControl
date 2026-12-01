// Funções puras: podem ser testadas sem React, rede ou Supabase.
export function validarCamposCategoria({ nome, descricao }) {
  const nomeLimpo = nome.trim()
  if (!nomeLimpo) throw new Error('Informe o nome da categoria.')
  if (Array.from(nomeLimpo).length > 80) {
    throw new Error('O nome deve ter no máximo 80 caracteres.')
  }
  return {
    nome: nomeLimpo,
    descricao: descricao.trim() || null,
  }
}

export function prepararCategoria(formulario, userId) {
  if (!userId) throw new Error('Sessão inválida. Entre novamente.')
  return { user_id: userId, ...validarCamposCategoria(formulario), ativo: true }
}

export function mensagemErroCategoria(error) {
  if (error?.code === '23505') return 'Você já possui uma categoria com esse nome.'
  if (error?.code === '42501') return 'Você não tem permissão para cadastrar esta categoria.'
  return 'Não foi possível cadastrar a categoria. Confira sua conexão e tente novamente.'
}
