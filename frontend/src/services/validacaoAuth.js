// Política de cadastro observada no painel do Supabase em 01/12/2026.
// Se a configuração de Auth mudar, atualizar esta constante e seus testes.
export const MINIMO_SENHA = 6
const SIMBOLOS = '!@#$%^&*()_+-=[]{};\'\\:"|<>?,./`~'

// Função pura: cada requisito é calculado a partir do state, sem chamar a API.
export function requisitosSenha(senha) {
  const texto = typeof senha === 'string' ? senha : ''
  return [
    { id: 'tamanho', rotulo: `Pelo menos ${MINIMO_SENHA} caracteres`, atendido: Array.from(texto).length >= MINIMO_SENHA },
    { id: 'minuscula', rotulo: 'Uma letra minúscula (a–z)', atendido: /[a-z]/.test(texto) },
    { id: 'maiuscula', rotulo: 'Uma letra maiúscula (A–Z)', atendido: /[A-Z]/.test(texto) },
    { id: 'numero', rotulo: 'Um número (0–9)', atendido: /[0-9]/.test(texto) },
    { id: 'simbolo', rotulo: 'Um símbolo aceito (ex.: !, @, #, $)', atendido: Array.from(texto).some(c => SIMBOLOS.includes(c)) },
  ]
}

export function senhaAtendeRequisitos(senha) {
  return requisitosSenha(senha).every(item => item.atendido)
}

// Bloqueia domínios reservados conhecidos, sem tentar adivinhar se uma caixa postal existe.
export function erroEmailCadastro(email) {
  const texto = typeof email === 'string' ? email.trim() : ''
  if (!/^[^\s@]+@[^\s@]+$/.test(texto)) return 'Informe um endereço de e-mail válido.'
  const dominio = texto.slice(texto.lastIndexOf('@') + 1).toLowerCase().replace(/\.$/, '')
  const exemplos = ['example.com', 'example.net', 'example.org']
  if (exemplos.some(d => dominio === d || dominio.endsWith(`.${d}`)) || /(?:^|\.)(example|test|invalid|localhost)$/.test(dominio)) {
    return 'Use um e-mail real sob seu controle. Domínios de exemplo e teste não são aceitos.'
  }
  return ''
}

export function erroCadastro({ nome, email, senha }) {
  if (typeof nome !== 'string' || !nome.trim() || Array.from(nome.trim()).length > 100) return 'Informe um nome de 1 a 100 caracteres.'
  return erroEmailCadastro(email) || (!senhaAtendeRequisitos(senha) ? 'A senha ainda não atende a todos os requisitos indicados.' : '')
}
