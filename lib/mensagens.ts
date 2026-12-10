// Mensagens das linguagens (tela "mensagem"). Cada linguagem tem o texto da
// fala, que também aparece como legenda, e, se existir, um vídeo em
// public/videos. As chaves são os nomes que a API do GitHub usa.

export type Mensagem = { texto: string; video?: string }

export const MENSAGENS: Record<string, Mensagem> = {
  JavaScript: {
    video: 'javascript',
    texto:
      'Oi, aqui é o JavaScript! Sabia que eu fui criado em só dez dias? Hoje eu rodo em todo navegador do mundo... e passei o ano inteiro rodando com você.',
  },
  TypeScript: {
    video: 'typescript',
    texto:
      'Olá, TypeScript falando. Eu sou o JavaScript com tipos, criado pela Microsoft. Esse ano eu peguei vários erros seus antes de eles acontecerem. De nada!',
  },
  Python: {
    video: 'python',
    texto:
      'Oi, é o Python. Meu nome não vem da cobra, vem de um grupo de comédia britânico! Eu gosto de código limpo e fácil de ler... igual ao seu esse ano.',
  },
  Java: {
    video: 'java',
    texto:
      'Olá, aqui é o Java. Meu nome é homenagem a um café da ilha de Java. Meu lema é escrever uma vez e rodar em qualquer lugar. Obrigado por esse ano juntos.',
  },
  'C#': {
    video: 'c-sharp',
    texto:
      'E aí, aqui é o C Sharp. Meu nome vem da música: sustenido, meio tom acima. Fui criado pela Microsoft e adoro construir jogos e sistemas. Valeu pela parceria!',
  },
  C: {
    video: 'c',
    texto: 'Oi... é o C. Nasci em mil novecentos e setenta e dois. Muitas linguagens vieram de mim. Respeito quem programa comigo.',
  },
  'C++': {
    video: 'c-plus-plus',
    texto:
      'Saudações, aqui é o C mais mais. Eu sou o C com classes, e estou dentro de muitos jogos e programas pesados. Quando você precisa de velocidade, pode me chamar.',
  },
  Go: {
    video: 'go',
    texto: 'Oi, aqui é o Go, criado no Google. Eu sou simples, rápido e faço muitas tarefas ao mesmo tempo. Igual a você esse ano.',
  },
  Rust: {
    video: 'rust',
    texto:
      'Olá, aqui é o Rust. Meu mascote é um caranguejo, e eu cuido da memória para você não ter surpresas. Programadores do mundo todo me elegem como uma das linguagens mais amadas.',
  },
  PHP: {
    video: 'php',
    texto:
      'Fala aí, aqui é o PHP! Muita gente fala mal de mim... mas boa parte dos sites da internet ainda roda comigo. Obrigado por ficar do meu lado.',
  },
  Ruby: {
    video: 'ruby',
    texto:
      'Olá, aqui é o Ruby. Nasci no Japão, e meu criador queria uma linguagem que deixasse quem programa feliz. Espero ter deixado você feliz esse ano.',
  },
  Kotlin: {
    video: 'kotlin',
    texto:
      'Oi, aqui é o Kotlin! Meu nome vem de uma ilha da Rússia. Sou a linguagem oficial dos aplicativos Android. Bora para o próximo ano?',
  },
  Swift: {
    texto:
      'Oi, é o Swift. A Apple me criou em dois mil e catorze para ser rápido e seguro. Cada aplicativo que você fez comigo ficou lindo.',
  },
  HTML: {
    texto:
      'Oi, somos o HTML e o CSS! Um cuida da estrutura, o outro deixa tudo bonito. Tudo o que você mostrou na tela esse ano passou pela gente.',
  },
  CSS: {
    texto:
      'Oi, somos o HTML e o CSS! Um cuida da estrutura, o outro deixa tudo bonito. Tudo o que você mostrou na tela esse ano passou pela gente.',
  },
  Shell: {
    texto:
      'Oi, aqui é o Shell. Eu existo desde os anos setenta, recebendo comandos no terminal. Toda vez que você automatizou alguma coisa, eu estava lá.',
  },
}

/**
 * Escolhe a mensagem pela regra combinada: a 1ª linguagem do top 5 que tem
 * vídeo; se nenhuma tem, a 1ª que tem pelo menos o texto.
 * `posicao` é o lugar da linguagem no ranking da pessoa (0 = nº 1).
 */
export function escolherMensagem(linguagens: { nome: string; percentual: number }[]) {
  const comVideo = linguagens.findIndex((l) => MENSAGENS[l.nome]?.video)
  const comTexto = linguagens.findIndex((l) => MENSAGENS[l.nome])
  const posicao = comVideo !== -1 ? comVideo : comTexto
  if (posicao === -1) return null
  const l = linguagens[posicao]
  return { ...MENSAGENS[l.nome], linguagem: l.nome, percentual: l.percentual, posicao }
}
