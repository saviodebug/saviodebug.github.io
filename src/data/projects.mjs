// Fonte única dos projetos: o site (PT e EN), o README deste repositório e a seção de projetos
// do README do perfil são gerados a partir daqui (scripts/build.mjs e scripts/readme.mjs).
//
// Regras de conteúdo:
// - só o que existe no código ou nos relatórios de auditoria de cada repositório;
// - sem IP, host, número de container, provedor interno, ID do Discord ou URL de painel privado;
// - repositório privado não tem link: aparece como "código-fonte privado";
// - sem números inventados: os poucos números citados são contagens feitas no código.

/** @typedef {{ pt: string, en: string }} Text */
/** @typedef {{ pt: string[], en: string[] }} TextList */
/**
 * @typedef {object} Shot
 * @property {string} file  nome base em assets/img (sem extensão nem largura)
 * @property {number} width largura do original em pixels
 * @property {number} height altura do original em pixels
 * @property {Text} alt
 * @property {Text} caption
 */
/**
 * @typedef {object} Project
 * @property {string} id
 * @property {string} ecosystem
 * @property {string} name
 * @property {Text} short  nome curto (lista de tecnologias)
 * @property {string[]} areas
 * @property {'public'|'private'|'partial'|'closed'} source
 * @property {Text} status
 * @property {Text} headline
 * @property {Text} summary
 * @property {Text} problem
 * @property {TextList} features
 * @property {string[]} tech
 * @property {Text} role
 * @property {TextList} challenges
 * @property {Text} [demo]
 * @property {{ label: Text, href: string, kind: 'github'|'site'|'docs'|'community', main?: boolean }[]} links  main: o repositório é o próprio projeto
 * @property {Shot[]} shots
 * @property {{ shape: string, icon: string }} [station]
 * @property {boolean} [secondary]
 * @property {string} [readme]  resumo de uma linha para os READMEs (português)
 */

export const areas = [
  { id: 'software', pt: 'Software', en: 'Software' },
  { id: 'backend', pt: 'Backend e APIs', en: 'Backend & APIs' },
  { id: 'web', pt: 'Web', en: 'Web' },
  { id: 'bots', pt: 'Bots e automação', en: 'Bots & automation' },
  { id: 'ai', pt: 'IA', en: 'AI' },
  { id: 'infra', pt: 'Infraestrutura e DevOps', en: 'Infrastructure & DevOps' },
  { id: 'data', pt: 'Bancos de dados', en: 'Databases' },
];

export const ecosystems = [
  {
    id: 'yoshi',
    name: 'Ecossistema YOSHI',
    nameEn: 'YOSHI ecosystem',
    intro: {
      pt: 'Um conjunto de serviços que mantenho para uma comunidade e um produto no Discord: o bot de atendimento, os serviços web de apoio, o painel de operação e a infraestrutura em que tudo roda, com monitoramento e troca automática de servidor. Cada parte abaixo é um pedaço do mesmo sistema.',
      en: 'A set of services I run for a community and a product on Discord: the support bot, the web services around it, the operations dashboard and the infrastructure underneath, with monitoring and automatic server failover. Each part below is a piece of the same system.',
    },
  },
  {
    id: 'confereai',
    name: 'ConfereAí',
    nameEn: 'ConfereAí',
    intro: {
      pt: 'Extensão de navegador e site educativo sobre verificação de notícias, feitos em dupla com Carolina Jardim Ribeiro.',
      en: 'A browser extension and an educational website about checking news, built together with Carolina Jardim Ribeiro.',
    },
  },
  {
    id: 'site',
    name: 'Este site',
    nameEn: 'This website',
    intro: { pt: 'O código deste portfólio.', en: 'The code behind this portfolio.' },
  },
];

/** @type {Project[]} */
export const projects = [
  {
    id: 'yoshibot',
    short: { pt: 'YoshiBot', en: 'YoshiBot' },
    ecosystem: 'yoshi',
    name: 'YoshiBot',
    areas: ['bots', 'ai', 'backend', 'data'],
    source: 'partial',
    status: {
      pt: 'Em produção. A versão 1 é aberta (MIT); a versão atual tem código-fonte privado.',
      en: 'In production. Version 1 is open source (MIT); the current version is private.',
    },
    headline: {
      pt: 'Atendimento com IA, moderação e troca automática de servidor.',
      en: 'AI-assisted support, moderation and automatic server failover.',
    },
    summary: {
      pt: 'Bot de Discord em Python que atende tickets com IA, serve de assistente para a equipe no privado, modera a comunidade, registra logs e continua no ar quando o servidor de casa cai ou perde a internet: uma reserva na nuvem, já no ar e em espera, assume em cerca de 10 minutos e devolve o atendimento quando a casa volta.',
      en: 'A Python Discord bot that answers support tickets with AI, works as a private assistant for the team, moderates the community, keeps logs and stays online when the home server goes down or loses its connection: a cloud standby, already running and waiting, takes over in about 10 minutes and hands back when home returns.',
    },
    problem: {
      pt: 'Responder tickets e moderar um servidor movimentado sem depender de alguém online o tempo todo, e sem parar quando o servidor de casa cai ou perde a internet.',
      en: 'Answering tickets and moderating a busy server without someone online all the time, and without going down when the home server crashes or loses its connection.',
    },
    features: {
      pt: [
        'Atendimento de tickets com IA: busca na base de conhecimento, vários motores de IA em fila com reserva, conferência da resposta antes de enviar e remoção de dados pessoais antes de qualquer chamada externa.',
        'Ações com efeito decididas por código, não pela IA; a IA só identifica o assunto.',
        'Assistente no privado da equipe: perguntas em linguagem natural, ordens sobre os tickets e um modo de teste que não toca em clientes.',
        'Tickets com transcript em HTML (sem scripts, todo conteúdo escapado) e avaliação do atendimento.',
        'Moderação: anti-spam com punição progressiva, comandos com checagem de hierarquia e verificação de membros.',
        'Logs de entrada e saída, mensagens apagadas e editadas, voz e cargos; avisos de vídeos e lives do YouTube.',
        'Recuperação depois de uma queda: responde os tickets que ficaram sem resposta e reprocessa o que chegou com o bot fora, sem repetir nada.',
        'Contingência: uma reserva na nuvem fica em espera e assume se o servidor de casa sumir (lease de 8 minutos mais 2 de folga); só um servidor atende por vez, com lease e fencing token num PostgreSQL gerenciado, e o atendimento volta ao principal depois de 10 minutos estável.',
      ],
      en: [
        'AI ticket support: knowledge-base retrieval, several AI engines queued with fallbacks, answer checks before sending, and personal data stripped before any external call.',
        'Actions with side effects are decided by code, not by the model; the AI only identifies the topic.',
        'Private assistant for the team: natural-language questions, commands about open tickets and a test mode that never touches customers.',
        'Tickets with HTML transcripts (no scripts, all content escaped) and support ratings.',
        'Moderation: anti-spam with progressive penalties, commands that check role hierarchy, and member verification.',
        'Logs for joins and leaves, deleted and edited messages, voice and roles; YouTube video and live alerts.',
        'Recovery after downtime: replies to tickets left unanswered and reprocesses what arrived while the bot was offline, without repeating anything.',
        'Failover: a cloud standby waits and takes over if the home server disappears (an 8-minute lease plus 2 minutes of slack); only one server answers at a time, using a lease and fencing token in a managed PostgreSQL, and service returns to the main server after 10 stable minutes.',
      ],
    },
    tech: ['Python', 'discord.py', 'asyncio', 'aiohttp', 'PostgreSQL', 'SQLite', 'OCR', 'LLMs', 'unittest'],
    role: {
      pt: 'Projeto meu, do começo ao fim: arquitetura, código, testes, publicação e operação.',
      en: 'My own project end to end: architecture, code, tests, deployment and operations.',
    },
    challenges: {
      pt: [
        'Evitar dois bots ligados ao mesmo tempo numa troca de servidor: o líder renova um lease pelo relógio do banco e para sozinho, pelo relógio local, antes de o lease vencer.',
        'Ações que não podem se repetir levam a época do líder; um líder antigo não executa nada depois da troca.',
        'Levar o estado local (SQLite e JSON) junto com a liderança: cópia pela API de backup do SQLite, hash, verificação de integridade e escrita atômica.',
        'Testar a contingência: testes de integração contra um PostgreSQL real simulam queda, oscilação curta e volta do principal. A versão atual tem 332 métodos de teste (contagem no código). A reserva está no ar desde dezembro de 2026; uma troca real em produção ainda não precisou acontecer.',
      ],
      en: [
        'Never running two bots at once during failover: the leader renews a lease on the database clock and stops by itself, on the local clock, before the lease expires.',
        'Actions that must not repeat carry the leader epoch, so an old leader cannot act after a handover.',
        'Moving local state (SQLite and JSON) along with leadership: SQLite backup API copy, hashing, integrity check and atomic writes.',
        'Testing failover: integration tests against a real PostgreSQL simulate a crash, a short network blip and the main server coming back. The current version has 332 test methods (counted in the code). The standby has been live since December 2026; a real production handover has not been needed yet.',
      ],
    },
    links: [
      { kind: 'github', main: true, href: 'https://github.com/saviodebug/YoshiBot', label: { pt: 'Versão 1 no GitHub', en: 'Version 1 on GitHub' } },
      { kind: 'community', href: 'https://discord.gg/2AHxXhb8Sh', label: { pt: 'Comunidade no Discord', en: 'Discord community' } },
    ],
    shots: [],
    station: { shape: 'octahedron', icon: 'yoshi-community.webp' },
    readme:
      'Bot de Discord em Python: atendimento de tickets com IA, assistente da equipe, moderação, logs e troca automática de servidor. v1 aberta; versão atual privada.',
  },
  {
    id: 'tickets',
    short: { pt: 'Yoshi Tickets', en: 'Yoshi Tickets' },
    ecosystem: 'yoshi',
    name: 'Yoshi Tickets',
    areas: ['web', 'backend', 'data'],
    source: 'private',
    status: {
      pt: 'Em produção. Código-fonte privado; versão pública com demonstração em preparação.',
      en: 'In production. Private source code; a public version with a demo is being prepared.',
    },
    headline: { pt: 'Transcripts de atendimento e verificação de membros.', en: 'Support transcripts and member verification.' },
    summary: {
      pt: 'Funções serverless em Node.js que servem os transcripts dos tickets por link secreto e verificam membros com login do Discord (OAuth 2.0), guardando só um HMAC e uma versão mascarada do IP.',
      en: 'Serverless Node.js functions that serve ticket transcripts through secret links and verify members with Discord login (OAuth 2.0), storing only an HMAC and a masked version of the IP address.',
    },
    problem: {
      pt: 'Dar ao cliente e à equipe acesso ao histórico de um ticket encerrado e barrar contas falsas, sem guardar mais dado pessoal do que o necessário.',
      en: 'Giving customers and staff access to a closed ticket history and stopping fake accounts, without keeping more personal data than needed.',
    },
    features: {
      pt: [
        'Transcript em HTML servido com CSP sem scripts, sem cache e sem referrer.',
        'Verificação com OAuth 2.0 do Discord (escopo mínimo), state assinado com HMAC e preso a um cookie HttpOnly.',
        'IP guardado só como HMAC e mostrado mascarado; marcação de VPN ou hospedagem para a equipe avaliar.',
        'Cada conta do banco só executa uma função SQL.',
      ],
      en: [
        'HTML transcripts served with a script-free CSP, no caching and no referrer.',
        'Verification with Discord OAuth 2.0 (minimal scope), HMAC-signed state bound to an HttpOnly cookie.',
        'IP stored only as an HMAC and shown masked; VPN or hosting flag for staff to review.',
        'Each database account can run a single SQL function.',
      ],
    },
    tech: ['Node.js', 'Vercel Functions', 'PostgreSQL', 'SQL', 'OAuth 2.0', 'HMAC', 'node:test'],
    role: { pt: 'Projeto meu: código, testes e publicação.', en: 'My own project: code, tests and deployment.' },
    challenges: {
      pt: [
        'Proteger o fluxo OAuth contra CSRF sem sessão no servidor: state aleatório, assinado e comparado com o cookie.',
        'Servir HTML gerado a partir de mensagens de terceiros sem abrir brecha para script, mesmo se o gerador falhar.',
        'Testar sem rede: banco e Discord simulados nos testes e numa demonstração local.',
      ],
      en: [
        'Protecting the OAuth flow from CSRF without server sessions: random state, signed and checked against the cookie.',
        'Serving HTML built from third-party messages without any room for scripts, even if the generator fails.',
        'Testing offline: database and Discord are simulated in the tests and in a local demo.',
      ],
    },
    demo: {
      pt: 'Demonstração local com banco e Discord simulados e dados fictícios (prints abaixo).',
      en: 'Local demo with simulated database and Discord and fictitious data (screenshots below).',
    },
    links: [],
    shots: [
      {
        file: 'tickets-transcript',
        width: 1366,
        height: 395,
        alt: {
          pt: 'Transcript de um ticket encerrado no estilo do Discord, com uma denúncia de conta falsa e dados fictícios',
          en: 'Discord-style transcript of a closed ticket reporting a fake account, with fictitious data',
        },
        caption: { pt: 'Transcript de ticket encerrado (demonstração, dados fictícios)', en: 'Closed ticket transcript (demo, fictitious data)' },
      },
      {
        file: 'tickets-registros',
        width: 1088,
        height: 410,
        alt: {
          pt: 'Tabela de verificações com HMAC do IP, IP mascarado, provedor e marcação de VPN, com dados fictícios',
          en: 'Verification table with IP HMAC, masked IP, provider and VPN flag, using fictitious data',
        },
        caption: { pt: 'Verificações como a equipe vê (dados fictícios)', en: 'Verifications as staff see them (fictitious data)' },
      },
    ],
    station: { shape: 'page', icon: 'tickets.svg' },
    readme:
      'Funções serverless em Node.js: transcripts de tickets por link secreto e verificação de membros com OAuth 2.0 do Discord, guardando só o HMAC do IP.',
  },
  {
    id: 'painel',
    short: { pt: 'Painel', en: 'Dashboard' },
    ecosystem: 'yoshi',
    name: 'Painel do homelab',
    areas: ['web', 'backend', 'infra', 'data'],
    source: 'private',
    status: {
      pt: 'Em uso. Código-fonte privado; versão pública com demonstração em preparação.',
      en: 'In use. Private source code; a public version with a demo is being prepared.',
    },
    headline: { pt: 'O servidor de casa, visto de fora sem ficar exposto.', en: 'The home server, seen from outside without being exposed.' },
    summary: {
      pt: 'Painel web para acompanhar e operar o servidor de casa de qualquer lugar: estado do Proxmox, containers, discos, serviços e alertas, contingência, uptime e uma fila de pedidos para o assistente de IA do bot.',
      en: 'A web dashboard to watch and operate the home server from anywhere: Proxmox status, containers, disks, services and alerts, failover, uptime, and a request queue for the bot AI assistant.',
    },
    problem: {
      pt: 'Saber de fora de casa se o servidor está saudável e agir nele sem abrir nenhuma porta para a internet.',
      en: 'Knowing from outside whether the home server is healthy, and acting on it, without opening any port to the internet.',
    },
    features: {
      pt: [
        'O servidor nunca recebe conexão de fora: ele publica um resumo num PostgreSQL gerenciado, e o painel lê esse resumo com contas de permissão mínima.',
        'Abas de servidor (containers, discos com SMART, systemd, alertas, checagens de segurança), contingência (quem é o líder, pulso, disponibilidade de 30 dias, troca manual) e uptime.',
        'Ações do painel viram pedidos numa fila; o lado de casa valida e executa.',
        'Aba de IA: testar uma pergunta, corrigir e gravar uma resposta conferida, voltar versões da base e acompanhar os motores.',
      ],
      en: [
        'The server never accepts inbound connections: it publishes a summary to a managed PostgreSQL, and the dashboard reads it with least-privilege accounts.',
        'Tabs for the server (containers, SMART disk health, systemd, alerts, security checks), failover (current leader, heartbeat, 30-day availability, manual switch) and uptime.',
        'Dashboard actions become requests in a queue; the home side validates and runs them.',
        'AI tab: test a question, fix and save a checked answer, roll back knowledge-base versions and watch the engines.',
      ],
    },
    tech: ['Node.js', 'JavaScript', 'PostgreSQL', 'Vercel Functions', 'Proxmox VE', 'node:test'],
    role: { pt: 'Projeto meu: código, testes e publicação.', en: 'My own project: code, tests and deployment.' },
    challenges: {
      pt: [
        'Sessão em cookie __Host- cifrado com AES-256-GCM, só POST da mesma origem e CSP sem unsafe-inline.',
        'Todo texto vindo do servidor entra na página por textContent; nenhum innerHTML com dado externo.',
        'Teste de navegador reproduzível com a demonstração e dados fictícios, também na largura de celular.',
      ],
      en: [
        'Session in an AES-256-GCM encrypted __Host- cookie, same-origin POST only, and a CSP without unsafe-inline.',
        'All server text reaches the page through textContent; no innerHTML with external data.',
        'Reproducible browser test against the demo with fictitious data, including a phone-width pass.',
      ],
    },
    demo: {
      pt: 'Demonstração local com servidor, banco e bot simulados (prints abaixo, dados fictícios).',
      en: 'Local demo with simulated server, database and bot (screenshots below, fictitious data).',
    },
    links: [],
    shots: [
      {
        file: 'painel-servidor',
        width: 1360,
        height: 900,
        alt: {
          pt: 'Aba Servidor do painel com CPU, memória, containers, discos, alertas e checagens de segurança, com dados fictícios',
          en: 'Server tab with CPU, memory, containers, disks, alerts and security checks, using fictitious data',
        },
        caption: { pt: 'Aba Servidor (demonstração com dados fictícios)', en: 'Server tab (demo with fictitious data)' },
      },
      {
        file: 'painel-contingencia',
        width: 1360,
        height: 540,
        alt: {
          pt: 'Aba Contingência do painel: servidor de casa atendendo, reserva em espera e disponibilidade de 30 dias, com dados fictícios',
          en: 'Failover tab: home server serving, standby waiting and 30-day availability, using fictitious data',
        },
        caption: { pt: 'Aba Contingência (demonstração com dados fictícios)', en: 'Failover tab (demo with fictitious data)' },
      },
    ],
    station: { shape: 'frames', icon: 'homelab.svg' },
    readme: 'Painel web para acompanhar e operar o servidor de casa sem expô-lo: lê o estado num PostgreSQL com contas de permissão mínima.',
  },
  {
    id: 'operacao',
    short: { pt: 'Operação', en: 'Operations' },
    ecosystem: 'yoshi',
    name: 'Monitoramento, failover e backups',
    areas: ['infra', 'bots', 'data'],
    source: 'partial',
    status: {
      pt: 'Em uso. O vigia é público; o módulo de lease está em preparação para publicação; a cópia externa cifrada está em implantação.',
      en: 'In use. The watchdog is public; the lease module is being prepared for release; the encrypted off-site copy is being rolled out.',
    },
    headline: { pt: 'Saber quando algo cai e voltar sem perder nada.', en: 'Knowing when something breaks and coming back without losing anything.' },
    summary: {
      pt: 'A parte de operação do ecossistema: um vigia fora de casa que avisa quando o servidor some, pulso de saúde, troca automática de servidor com lease e fencing token, recuperação depois da queda, publicação com teste e volta automática, e backups verificados.',
      en: 'The operations side of the ecosystem: an off-site watchdog that alerts when the server disappears, health heartbeats, automatic failover with a lease and fencing token, recovery after downtime, deploys that test and roll back, and verified backups.',
    },
    problem: {
      pt: 'Um monitor rodando dentro do servidor não avisa quando o servidor inteiro cai, e uma troca de servidor mal feita pode deixar dois bots atendendo ao mesmo tempo.',
      en: 'A monitor running inside the server cannot alert when the whole server goes down, and a careless failover can leave two bots answering at the same time.',
    },
    features: {
      pt: [
        'yoshi-watchdog: workflow do GitHub Actions que roda a cada 5 minutos, consulta um heartbeat autenticado e avisa no Discord se o servidor passar de 10 minutos sem sinal; repete o aviso a cada 6 horas e avisa quando normaliza.',
        'lease-fencing: biblioteca Python (asyncio) extraída da contingência do bot, com lease, época, autoparada e ações protegidas por fencing token, testada sem banco e contra PostgreSQL real.',
        'Publicação do bot por script que roda a suíte de testes antes de trocar o código e volta a versão anterior se o bot não subir.',
        'Backups diários com cópia consistente do SQLite, verificação de integridade e retenção; cópia externa cifrada com age em implantação.',
      ],
      en: [
        'yoshi-watchdog: a GitHub Actions workflow that runs every 5 minutes, checks an authenticated heartbeat and alerts on Discord if the server goes 10 minutes without a signal; it repeats every 6 hours and reports recovery.',
        'lease-fencing: a Python (asyncio) library extracted from the bot failover, with lease, epoch, self-stop and fencing-token protected actions, tested without a database and against a real PostgreSQL.',
        'Bot deploys through a script that runs the test suite before switching code and rolls back if the bot does not start.',
        'Daily backups with a consistent SQLite copy, integrity check and retention; an encrypted off-site copy with age is being rolled out.',
      ],
    },
    tech: ['GitHub Actions', 'Python', 'asyncio', 'PostgreSQL', 'systemd', 'shell', 'age'],
    role: { pt: 'Projeto meu: desenho, código, testes e operação.', en: 'My own project: design, code, tests and operations.' },
    challenges: {
      pt: [
        'Monitorar de fora sem expor nada: o log público do vigia mostra só dois valores booleanos, e os segredos ficam nos segredos do repositório, fora do código.',
        'Prazo em toda chamada ao banco no lease-fencing, para uma consulta travada não atrasar a autoparada do líder.',
        'Manter o agendamento gratuito vivo: repositório público e commit de manutenção quando o último tem mais de 45 dias.',
      ],
      en: [
        'Monitoring from outside without exposing anything: the public watchdog log only shows two booleans, and secrets live in the repository secret store, outside the code.',
        'A timeout on every database call in lease-fencing, so a stuck query cannot delay the leader self-stop.',
        'Keeping the free schedule alive: a public repository and a maintenance commit when the last one is older than 45 days.',
      ],
    },
    demo: {
      pt: 'O lease-fencing tem uma demonstração sem banco: dois nós, queda, troca, volta e uma fila de pedidos sem repetição.',
      en: 'lease-fencing ships a database-free demo: two nodes, a crash, a handover, the return and a request queue with no repeats.',
    },
    links: [
      { kind: 'github', href: 'https://github.com/saviodebug/yoshi-watchdog', label: { pt: 'yoshi-watchdog no GitHub', en: 'yoshi-watchdog on GitHub' } },
    ],
    shots: [],
    station: { shape: 'rings', icon: 'watchdog.svg' },
    readme:
      'Vigia externo no GitHub Actions, troca automática de servidor com lease e fencing token (biblioteca lease-fencing), recuperação após queda e backups verificados.',
  },
  {
    id: 'infra',
    short: { pt: 'Infraestrutura', en: 'Infrastructure' },
    ecosystem: 'yoshi',
    name: 'Infraestrutura com Proxmox e Docker',
    areas: ['infra'],
    source: 'private',
    status: { pt: 'Em uso. Configuração privada.', en: 'In use. Private configuration.' },
    headline: {
      pt: 'Um servidor em casa, um reserva na nuvem e nada aberto para fora.',
      en: 'A server at home, a standby in the cloud and nothing open to the internet.',
    },
    summary: {
      pt: 'Servidor Proxmox VE em casa com containers LXC separados por serviço (o bot, um gateway de IA e serviços de apoio), Docker Compose onde faz sentido e um servidor reserva na nuvem para a contingência.',
      en: 'A Proxmox VE server at home with LXC containers per service (the bot, an AI gateway and support services), Docker Compose where it fits, and a cloud standby server for failover.',
    },
    problem: {
      pt: 'Rodar os serviços do ecossistema com baixo custo, isolados entre si e fáceis de restaurar.',
      en: 'Running the ecosystem services cheaply, isolated from each other and easy to restore.',
    },
    features: {
      pt: [
        'Um container LXC por serviço no Proxmox VE.',
        'Docker Compose com imagens fixadas por digest, limites de memória e healthchecks.',
        'Segredos gerados no próprio servidor e fora do Git.',
        'Nenhuma porta aberta para a internet: o painel lê pelo banco e o vigia consulta um heartbeat publicado de dentro para fora.',
        'Backups com timer do systemd e verificação de integridade.',
      ],
      en: [
        'One LXC container per service on Proxmox VE.',
        'Docker Compose with digest-pinned images, memory limits and healthchecks.',
        'Secrets generated on the server itself and kept out of Git.',
        'No port open to the internet: the dashboard reads from the database and the watchdog checks a heartbeat pushed from inside.',
        'Backups on a systemd timer, with integrity checks.',
      ],
    },
    tech: ['Proxmox VE', 'LXC', 'Docker', 'Docker Compose', 'Linux', 'systemd', 'PostgreSQL'],
    role: { pt: 'Instalação, configuração e administração.', en: 'Installation, configuration and administration.' },
    challenges: {
      pt: [
        'Separar o que pode cair junto: cada serviço no seu container, com estado local copiado para fora.',
        'Documentar a operação sem publicar o mapa da rede: endereços, nomes de máquinas e painéis internos ficam fora deste site.',
      ],
      en: [
        'Separating what can fail together: each service in its own container, with local state copied off the box.',
        'Documenting operations without publishing the network map: addresses, machine names and internal dashboards stay out of this site.',
      ],
    },
    links: [],
    shots: [],
    station: { shape: 'shards', icon: 'infra.svg' },
    readme: 'Proxmox VE com containers LXC por serviço, Docker Compose com imagens fixadas, segredos fora do Git e nenhuma porta aberta para a internet.',
  },
  {
    id: 'control-studio',
    short: { pt: 'Control Studio', en: 'Control Studio' },
    ecosystem: 'yoshi',
    name: 'YOSHI Control Studio',
    areas: ['software'],
    source: 'closed',
    secondary: true,
    status: {
      pt: 'Produto comercial em uso. Código fechado; o repositório público (Macro-Yoshi) tem a documentação e as versões oficiais.',
      en: 'Commercial product in use. Closed source; the public repository (Macro-Yoshi) holds the documentation and official releases.',
    },
    headline: { pt: 'Aplicação para Windows com macros e perfis.', en: 'A Windows application with macros and profiles.' },
    summary: {
      pt: 'Aplicação comercial para Windows, com macros, perfis e editor Lua. É o produto atendido pelo bot e pelos serviços acima.',
      en: 'A commercial Windows application with macros, profiles and a Lua editor. It is the product supported by the bot and the services above.',
    },
    problem: { pt: '', en: '' },
    features: { pt: [], en: [] },
    tech: ['Windows', 'Lua'],
    role: { pt: 'Produto meu.', en: 'My own product.' },
    challenges: { pt: [], en: [] },
    links: [
      { kind: 'docs', main: true, href: 'https://github.com/saviodebug/Macro-Yoshi', label: { pt: 'Documentação no GitHub', en: 'Documentation on GitHub' } },
    ],
    shots: [],
    readme: 'Aplicação comercial para Windows com macros, perfis e editor Lua. Código fechado; o repositório tem a documentação e as versões oficiais.',
  },
  {
    id: 'confereai',
    ecosystem: 'confereai',
    short: { pt: 'ConfereAí', en: 'ConfereAí' },
    name: 'ConfereAí',
    areas: ['web', 'backend', 'ai', 'data', 'software'],
    source: 'partial',
    status: {
      pt: 'Publicado: extensão e site no ar. A extensão é aberta (MIT); o código do site ainda é privado.',
      en: 'Published: the extension and the website are live. The extension is open source (MIT); the website code is still private.',
    },
    headline: { pt: 'Sinais de risco em notícias, no navegador.', en: 'Risk signals in news, right in the browser.' },
    summary: {
      pt: 'Extensão de navegador (Manifest V3) que analisa a notícia aberta ou um print e aponta sinais de risco, com OCR local, uma API em Node.js/Express e histórico por instalação. O site educativo explica a metodologia, os critérios e como verificar uma notícia.',
      en: 'A browser extension (Manifest V3) that analyses the open news page or a screenshot and points out risk signals, with local OCR, a Node.js/Express API and per-install history. The educational website explains the method, the criteria and how to check a story.',
    },
    problem: {
      pt: 'Ajudar quem lê notícias sobre política e eleições a perceber sinais de desinformação antes de compartilhar, sem prometer um veredito de verdadeiro ou falso.',
      en: 'Helping readers of political and election news notice signs of misinformation before sharing, without promising a true-or-false verdict.',
    },
    features: {
      pt: [
        'Análise da página aberta ou de um print, com OCR feito no próprio navegador (Tesseract.js).',
        'Critérios com pesos definidos no código da API; capturas com pouco texto viram "análise não conclusiva", sem nota.',
        'Parecer opcional de um modelo de IA com indícios a favor e contra, sem presumir autor, data ou fonte.',
        'Histórico por instalação, com credencial assinada pela API; Supabase em produção e SQLite no ambiente local.',
        'Site educativo gerado por um script Node sem dependências: metodologia, critérios e artigos.',
      ],
      en: [
        'Analyses the open page or a screenshot, with OCR running in the browser (Tesseract.js).',
        'Weighted criteria defined in the API code; captures with too little text become an "inconclusive analysis" with no score.',
        'Optional AI opinion listing signs for and against, without assuming author, date or source.',
        'Per-install history with a credential signed by the API; Supabase in production and SQLite locally.',
        'Educational website built by a dependency-free Node script: method, criteria and articles.',
      ],
    },
    tech: ['JavaScript', 'Manifest V3', 'Node.js', 'Express', 'Tesseract.js', 'Supabase', 'SQLite', 'Gemini API', 'node:test'],
    role: {
      pt: 'Projeto em dupla com Carolina Jardim Ribeiro, coautora da extensão e do conteúdo do site.',
      en: 'Built together with Carolina Jardim Ribeiro, co-author of the extension and of the website content.',
    },
    challenges: {
      pt: [
        'OCR empacotado sem avaliação dinâmica de código, como exige a revisão da Mozilla.',
        'Trocar o identificador livre de cada instalação por uma credencial assinada, para ninguém ler o histórico de outra pessoa.',
        'Guardar o mínimo: o histórico salva só um trecho curto do texto analisado.',
        'Testes automatizados da API com node:test.',
      ],
      en: [
        'Bundled OCR without dynamic code evaluation, as Mozilla review requires.',
        "Replacing a free-form install identifier with a signed credential, so nobody can read someone else's history.",
        'Keeping the minimum: history stores only a short excerpt of the analysed text.',
        'Automated API tests with node:test.',
      ],
    },
    demo: {
      pt: 'O site está no ar; os prints da extensão foram feitos com uma notícia fictícia e a API local.',
      en: 'The website is live; the extension screenshots use a fictitious article and the local API.',
    },
    links: [
      { kind: 'github', main: true, href: 'https://github.com/saviodebug/ConfereAi', label: { pt: 'Extensão no GitHub', en: 'Extension on GitHub' } },
      { kind: 'site', href: 'https://confereai-site.vercel.app/', label: { pt: 'Site do projeto', en: 'Project website' } },
    ],
    shots: [
      {
        file: 'confereai-analise',
        width: 1280,
        height: 730,
        alt: {
          pt: 'Painel da extensão ConfereAí com uma análise de notícia fictícia: sinais encontrados e critérios aplicados',
          en: 'ConfereAí extension dashboard with an analysis of a fictitious article: signals found and criteria applied',
        },
        caption: { pt: 'Extensão: análise de uma notícia fictícia com a API local', en: 'Extension: analysis of a fictitious article with the local API' },
      },
      {
        file: 'confereai-site',
        width: 1366,
        height: 600,
        alt: { pt: 'Página inicial do site educativo do ConfereAí', en: 'Home page of the ConfereAí educational website' },
        caption: { pt: 'Site educativo', en: 'Educational website' },
      },
    ],
    station: { shape: 'shards', icon: 'confereai-logo.webp' },
    readme:
      'Extensão de navegador (Manifest V3) que aponta sinais de risco em notícias, com OCR local, API em Node.js/Express e site educativo. Com Carolina Jardim Ribeiro.',
  },
  {
    id: 'portfolio',
    short: { pt: 'Este site', en: 'This site' },
    ecosystem: 'site',
    name: 'saviodebug.github.io',
    areas: ['web'],
    source: 'public',
    secondary: true,
    status: { pt: 'No ar.', en: 'Live.' },
    headline: { pt: 'Este portfólio.', en: 'This portfolio.' },
    summary: {
      pt: 'HTML, CSS e JavaScript sem framework, com cena 3D em Three.js carregada sob demanda, PT e EN gerados de uma fonte única de dados, testes e verificação no GitHub Actions.',
      en: 'HTML, CSS and JavaScript without a framework, an on-demand Three.js 3D scene, PT and EN pages generated from a single data source, tests and checks on GitHub Actions.',
    },
    problem: { pt: '', en: '' },
    features: { pt: [], en: [] },
    tech: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'esbuild', 'GitHub Actions'],
    role: { pt: 'Projeto meu.', en: 'My own project.' },
    challenges: { pt: [], en: [] },
    links: [
      { kind: 'github', main: true, href: 'https://github.com/saviodebug/saviodebug.github.io', label: { pt: 'Código deste site', en: 'Source of this site' } },
    ],
    shots: [],
    readme: 'Este portfólio: HTML, CSS e JavaScript, cena 3D em Three.js sob demanda, PT e EN gerados a partir de uma fonte única.',
  },
];
