// Traduz códigos estáveis de Auth sem expor detalhes internos ou credenciais.
// O servidor continua responsável pela autorização e pela política de senhas.
export function mensagemAuth(error) {
  switch (error?.code) {
    case 'invalid_credentials': return 'E-mail ou senha incorretos. Confira e tente novamente.'
    case 'email_not_confirmed': return 'O e-mail ainda não foi confirmado. Confira sua caixa de entrada ou contate o responsável pelo sistema.'
    case 'user_already_exists': case 'email_exists': return 'Não foi possível cadastrar. Se já possui conta, tente entrar.'
    case 'email_address_invalid': return 'O endereço de e-mail foi rejeitado. Use um e-mail real, sem domínios de exemplo ou teste.'
    case 'email_address_not_authorized': return 'O serviço de e-mail não está autorizado a enviar mensagens para este endereço. Contate o responsável pelo sistema.'
    case 'weak_password': return 'A senha não atende aos requisitos de segurança do servidor. Confira as regras de senha e tente outra.'
    case 'over_email_send_rate_limit': return 'Limite de envio de e-mails atingido. Tente novamente mais tarde.'
    case 'over_request_rate_limit': return 'Muitas solicitações em pouco tempo. Aguarde antes de tentar novamente.'
    case 'signup_disabled': case 'email_provider_disabled': return 'O cadastro por e-mail está desativado. Contate o responsável pelo sistema.'
    default:
      if (Number(error?.status) === 429) return 'Limite temporário de solicitações atingido. Tente novamente mais tarde.'
      if (/fetch|network/i.test(error?.message ?? '')) return 'Não foi possível conectar. Confira sua internet e tente novamente.'
      return 'Não foi possível concluir a operação. Confira os dados e tente novamente.'
  }
}
