// Validação usada pelas Server Actions e pelas API Routes.
// (Um arquivo 'use server' só pode exportar funções async, por isso a regra
// mora aqui e não em actions.ts.)

// Regras de nome de usuário do GitHub: 1 a 39 caracteres, letras, números e
// hífen; não começa nem termina com hífen e não tem dois hífens seguidos.
export const USUARIO_VALIDO = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i

export function usuarioValido(usuario: string): boolean {
  return USUARIO_VALIDO.test(usuario)
}
