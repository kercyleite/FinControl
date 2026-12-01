// Traduz erros comuns sem apresentar detalhes internos ou credenciais.
export function mensagemAuth(error) {
  switch (error?.code) {
    case 'invalid_credentials': return 'E-mail ou senha incorretos. Confira e tente novamente.'
    case 'email_not_confirmed': return 'O e-mail ainda não foi confirmado. Confira a configuração de Auth.'
    case 'user_already_exists': case 'email_exists': return 'Não foi possível cadastrar. Se já possui conta, tente entrar.'
    case 'weak_password': return 'Escolha uma senha que atenda aos requisitos do Supabase.'
    case 'over_email_send_rate_limit': case 'over_request_rate_limit': return 'Muitas tentativas. Aguarde um pouco e tente novamente.'
    case 'signup_disabled': return 'O cadastro está desativado. Confira as configurações de Auth.'
    default:
      if (/fetch|network/i.test(error?.message ?? '')) return 'Não foi possível conectar. Confira sua internet e tente novamente.'
      return 'Não foi possível concluir a operação. Confira os dados e tente novamente.'
  }
}
