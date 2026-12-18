// Diagrama do ecossistema YOSHI. Só papéis genéricos: sem IP, host, número de container,
// nome de provedor ou endereço interno. Coordenadas num viewBox de 1000 x 600.

export const nodes = [
  { id: 'discord', x: 90, y: 300, w: 150, label: { pt: 'Discord', en: 'Discord' }, sub: { pt: 'comunidade e equipe', en: 'community and staff' } },
  {
    id: 'bot',
    x: 380,
    y: 190,
    w: 190,
    label: { pt: 'YoshiBot', en: 'YoshiBot' },
    sub: { pt: 'servidor principal, em casa', en: 'main server, at home' },
    project: 'yoshibot',
    group: 'casa',
  },
  { id: 'ia', x: 380, y: 60, w: 170, label: { pt: 'Modelos de IA', en: 'AI models' }, sub: { pt: 'motores com reserva', en: 'engines with fallback' } },
  {
    id: 'reserva',
    x: 380,
    y: 480,
    w: 190,
    label: { pt: 'Servidor reserva', en: 'Standby server' },
    sub: { pt: 'na nuvem, em espera', en: 'in the cloud, waiting' },
    project: 'operacao',
  },
  {
    id: 'banco',
    x: 660,
    y: 300,
    w: 190,
    label: { pt: 'PostgreSQL gerenciado', en: 'Managed PostgreSQL' },
    sub: { pt: 'lease, estado, resumos', en: 'lease, state, summaries' },
  },
  {
    id: 'tickets',
    x: 900,
    y: 150,
    w: 170,
    label: { pt: 'Yoshi Tickets', en: 'Yoshi Tickets' },
    sub: { pt: 'transcripts e verificação', en: 'transcripts & verification' },
    project: 'tickets',
  },
  {
    id: 'painel',
    x: 900,
    y: 300,
    w: 170,
    label: { pt: 'Painel', en: 'Dashboard' },
    sub: { pt: 'estado e ações', en: 'status and actions' },
    project: 'painel',
  },
  {
    id: 'vigia',
    x: 900,
    y: 450,
    w: 170,
    label: { pt: 'yoshi-watchdog', en: 'yoshi-watchdog' },
    sub: { pt: 'GitHub Actions, 5 min', en: 'GitHub Actions, 5 min' },
    project: 'operacao',
  },
  {
    id: 'backup',
    x: 660,
    y: 80,
    w: 170,
    label: { pt: 'Cópia externa', en: 'Off-site copy' },
    sub: { pt: 'cifrada com age', en: 'encrypted with age' },
    project: 'operacao',
  },
];

// Cada ligação: de, para, e em quais cenários ela aparece ativa.
export const edges = [
  { id: 'discord-bot', from: 'discord', to: 'bot', scenarios: ['normal', 'painel'] },
  { id: 'bot-ia', from: 'bot', to: 'ia', scenarios: ['normal'] },
  { id: 'bot-banco', from: 'bot', to: 'banco', scenarios: ['normal', 'painel', 'volta'] },
  { id: 'banco-tickets', from: 'banco', to: 'tickets', scenarios: ['normal'] },
  { id: 'banco-painel', from: 'banco', to: 'painel', scenarios: ['normal', 'painel'] },
  { id: 'banco-vigia', from: 'banco', to: 'vigia', scenarios: ['normal', 'queda'] },
  { id: 'reserva-banco', from: 'reserva', to: 'banco', scenarios: ['queda', 'volta'] },
  { id: 'discord-reserva', from: 'discord', to: 'reserva', scenarios: ['queda'] },
  { id: 'vigia-discord', from: 'vigia', to: 'discord', scenarios: ['queda'], curve: 'bottom' },
  { id: 'bot-backup', from: 'bot', to: 'backup', scenarios: ['backup'] },
];

export const scenarios = [
  {
    id: 'normal',
    label: { pt: 'Operação normal', en: 'Normal operation' },
    down: [],
    steps: {
      pt: [
        'O bot atende o Discord a partir do servidor de casa e consulta os modelos de IA quando precisa.',
        'A cada 30 segundos ele renova o lease no PostgreSQL e publica um resumo do servidor.',
        'O painel e o site de transcripts leem do banco; o vigia consulta um heartbeat autenticado com a hora do último resumo. Ninguém se conecta ao servidor de casa.',
      ],
      en: [
        'The bot serves Discord from the home server and calls the AI models when needed.',
        'Every 30 seconds it renews the lease in PostgreSQL and publishes a server summary.',
        'The dashboard and the transcript site read from the database; the watchdog checks an authenticated heartbeat with the time of the last summary. Nobody connects to the home server.',
      ],
    },
  },
  {
    id: 'queda',
    label: { pt: 'Queda do servidor de casa', en: 'Home server goes down' },
    down: ['bot'],
    steps: {
      pt: [
        'O servidor de casa para de renovar o lease. Se ainda estiver vivo sem rede, o bot dele para sozinho antes de o lease vencer.',
        'Com o lease vencido há mais de 2 minutos, a reserva assume com uma época nova e recebe o estado salvo no banco.',
        'O vigia no GitHub Actions percebe a falta de sinal e avisa no Discord.',
      ],
      en: [
        'The home server stops renewing the lease. If it is alive but offline, its bot stops by itself before the lease expires.',
        'Once the lease has been expired for over 2 minutes, the standby takes over with a new epoch and loads the state saved in the database.',
        'The watchdog on GitHub Actions notices the missing heartbeat and alerts on Discord.',
      ],
    },
  },
  {
    id: 'volta',
    label: { pt: 'Volta ao principal', en: 'Back to main' },
    down: [],
    steps: {
      pt: [
        'O servidor de casa volta e fica estável por 10 minutos.',
        'A reserva fecha o bot, envia o estado ao banco e libera o lease.',
        'O principal assume com a época seguinte; ações antigas não se repetem.',
      ],
      en: [
        'The home server comes back and stays stable for 10 minutes.',
        'The standby shuts its bot down, uploads the state and releases the lease.',
        'The main server takes over with the next epoch; old actions are never repeated.',
      ],
    },
  },
  {
    id: 'painel',
    label: { pt: 'Ação pelo painel', en: 'Action from the dashboard' },
    down: [],
    steps: {
      pt: [
        'No painel, o dono pede uma ação (por exemplo, testar uma resposta da IA).',
        'O pedido vai para uma fila no banco; o painel não fala com o servidor de casa.',
        'O bot lê a fila, valida o pedido, executa e grava o resultado para o painel mostrar.',
      ],
      en: [
        'On the dashboard, the owner requests an action (for example, testing an AI answer).',
        'The request goes into a queue in the database; the dashboard never talks to the home server.',
        'The bot reads the queue, validates the request, runs it and stores the result for the dashboard.',
      ],
    },
  },
  {
    id: 'backup',
    label: { pt: 'Backup', en: 'Backup' },
    down: [],
    steps: {
      pt: [
        'Todo dia o servidor faz uma cópia consistente dos bancos locais e confere a integridade.',
        'A cópia externa é cifrada com age antes de sair de casa (em implantação).',
      ],
      en: [
        'Every day the server makes a consistent copy of the local databases and checks integrity.',
        'The off-site copy is encrypted with age before leaving home (being rolled out).',
      ],
    },
  },
];
