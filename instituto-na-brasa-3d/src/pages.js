// Conteúdo de cada tela do protótipo, copiado da página real do admin (título, filtros, colunas e
// botões em nabrasa-admin/admin/src/app/(dashboard)/<rota>/page.tsx). As linhas são exemplos.
//
// Célula de tabela: texto, ou { b: 'texto', t: 'success' | 'warning' | 'danger' | 'neutral' } para selo.
// `stats` pode ser uma função que recebe os dados da API (dashboard, finance, auditorium).

import { formatBRL, num } from './api.js'

const ok = (b) => ({ b, t: 'success' })
const warn = (b) => ({ b, t: 'warning' })
const bad = (b) => ({ b, t: 'danger' })
const neutral = (b) => ({ b, t: 'neutral' })

export const PAGES = {
  /* ---------------- Dashboard ---------------- */
  '/dashboard': {
    overline: 'Visão geral',
    title: 'Dashboard',
    actions: [{ label: 'Novo produto', path: '/products/new' }],
    stats: (d) =>
      d.dashboard && [
        ['Intenções de compra', num(d.dashboard.purchaseIntents.total)],
        ['Valor potencial', formatBRL(d.dashboard.purchaseIntents.potentialValueCents)],
        ['Clientes cadastrados', num(d.dashboard.customers.total)],
        ['Aguardando WhatsApp', num(d.dashboard.purchaseIntents.pendingWhatsapp)],
      ],
    note: 'Valor potencial soma as intenções de compra não canceladas. Não é faturamento: a venda é concluída pelo vendedor no WhatsApp.',
    cards: (d) =>
      d.dashboard && [
        {
          eyebrow: 'Catálogo',
          title: 'Produtos',
          items: [
            ['Total', num(d.dashboard.products.total)],
            ['Ativos', num(d.dashboard.products.active)],
            ['Rascunhos', num(d.dashboard.products.draft)],
            ['Inativos', num(d.dashboard.products.inactive)],
          ],
          alert:
            d.dashboard.products.outOfStock + d.dashboard.products.lowStock > 0
              ? { text: `${d.dashboard.products.outOfStock} sem estoque · ${d.dashboard.products.lowStock} com estoque baixo.`, path: '/inventory' }
              : null,
        },
      ],
    tableTitle: 'Pedidos recentes · últimos 30 dias',
    tableLink: { label: 'Ver todos', path: '/orders' },
    rowsFrom: '/orders',
  },

  /* ---------------- Loja ---------------- */
  '/store-guide': {
    overline: 'Loja',
    title: 'O que mudar onde',
    guide: [
      {
        title: 'Pelo painel',
        items: [
          ['Preço, fotos, descrição e estoque', 'Produtos → abrir o produto'],
          ['Produtos em destaque na entrada da loja', 'Produtos → Destaque na entrada'],
          ['Categorias do menu da loja', 'Categorias'],
          ['Andamento de um pedido do WhatsApp', 'Pedidos → abrir o pedido'],
          ['Quantidade e alerta de estoque', 'Estoque'],
        ],
      },
      {
        eyebrow: 'Só com o programador',
        title: 'O que não muda pelo painel',
        items: [
          ['Textos fixos, cores e layout da loja', 'Código da Store'],
          ['Formas de pagamento online', 'Integração PagBank'],
          ['Domínio, e-mails e número do WhatsApp', 'Configuração do servidor'],
        ],
      },
    ],
  },
  '/orders': {
    rowActions: ['Mudar para Em contato', 'Marcar como concluído', 'Cancelar pedido'],
    overline: 'Intenções de compra',
    title: 'Pedidos',
    filters: ['Todos', 'Aguardando', 'Em contato', 'Concluídos', 'Cancelados'],
    stats: (d) =>
      d.dashboard && [
        ['Intenções de compra', num(d.dashboard.purchaseIntents.total)],
        ['Aguardando WhatsApp', num(d.dashboard.purchaseIntents.pendingWhatsapp)],
        ['Valor potencial', formatBRL(d.dashboard.purchaseIntents.potentialValueCents)],
      ],
    columns: ['Pedido', 'Cliente', 'Status', 'Itens', 'Data', { label: 'Total', align: 'right' }],
    rows: [
      ['#1042', 'Rafael Souza', warn('Aguardando WhatsApp'), '3', '18/12 14:22', 'R$ 489,00'],
      ['#1041', 'Bruno Almeida', neutral('Em contato'), '1', '18/12 11:05', 'R$ 129,00'],
      ['#1040', 'Lucas Ferreira', ok('Concluído'), '2', '17/12 19:40', 'R$ 418,00'],
      ['#1039', 'Thiago Martins', warn('Aguardando WhatsApp'), '1', '17/12 16:12', 'R$ 289,00'],
      ['#1038', 'Diego Ribeiro', bad('Cancelado'), '4', '16/12 10:31', 'R$ 612,90'],
      ['#1037', 'Gustavo Lima', ok('Concluído'), '2', '15/12 21:08', 'R$ 208,90'],
    ],
  },
  '/products': {
    rowActions: ['Editar dados e preço', 'Destacar na entrada', 'Variações e tamanhos', 'Enviar fotos', 'Reordenar fotos', 'Texto alternativo das fotos', 'Desativar produto'],
    overline: 'Catálogo',
    title: 'Produtos',
    actions: [{ label: 'Novo produto', path: '/products/new' }],
    filters: ['Todos', 'Ativos', 'Rascunhos', 'Inativos', 'Estoque baixo', 'Sem estoque'],
    columns: ['Produto', 'Categoria', 'Status', 'Estoque', { label: 'Preço', align: 'right' }],
    rows: [
      ['Camiseta Na Brasa Preta', 'Vestuário', ok('Ativo'), '42', 'R$ 129,00'],
      ['Moletom Liderança', 'Vestuário', ok('Ativo'), '15', 'R$ 289,00'],
      ['Boné Brasa', 'Acessórios', ok('Ativo'), warn('8 · baixo'), 'R$ 99,00'],
      ['Livro Homem 360', 'Livros', ok('Ativo'), '31', 'R$ 79,90'],
      ['Caneca Imersão', 'Casa', neutral('Rascunho'), '0', 'R$ 59,00'],
      ['Garrafa térmica NB', 'Acessórios', bad('Inativo'), bad('Sem estoque'), 'R$ 119,00'],
    ],
  },
  '/products/new': {
    overline: 'Catálogo',
    title: 'Novo produto',
    form: [
      { label: 'Nome', placeholder: 'Ex.: Camiseta Na Brasa Preta' },
      { label: 'Categoria', options: ['Vestuário', 'Acessórios', 'Livros', 'Casa'] },
      { label: 'Preço', placeholder: 'R$ 0,00', half: true },
      { label: 'Estoque inicial', placeholder: '0', half: true },
      { label: 'Status', options: ['Rascunho', 'Ativo', 'Inativo'] },
      { label: 'Descrição', textarea: true },
      { label: 'Fotos', file: 'Arraste as fotos ou clique para escolher' },
    ],
    submit: ['Salvar rascunho', 'Publicar'],
  },
  '/categories': {
    rowActions: ['Editar categoria'],
    overline: 'Catálogo',
    title: 'Categorias',
    actions: [{ label: 'Nova categoria' }],
    columns: ['Categoria', 'Produtos', 'Ordem', 'Situação'],
    rows: [
      ['Vestuário', '18', '1', ok('Ativa')],
      ['Acessórios', '12', '2', ok('Ativa')],
      ['Livros', '6', '3', ok('Ativa')],
      ['Casa', '4', '4', neutral('Oculta')],
    ],
  },
  '/inventory': {
    rowActions: ['Ajustar estoque', 'Ver movimentações'],
    overline: 'Operação',
    title: 'Estoque',
    filters: ['Todos', 'Estoque baixo', 'Sem estoque'],
    stats: (d) =>
      d.dashboard && [
        ['Produtos ativos', num(d.dashboard.products.active)],
        ['Estoque baixo', num(d.dashboard.products.lowStock)],
        ['Sem estoque', num(d.dashboard.products.outOfStock)],
      ],
    columns: ['Item', 'Situação', { label: 'Quantidade', align: 'right' }, { label: 'Alerta', align: 'right' }, 'Atualizado'],
    rows: [
      ['Camiseta Na Brasa Preta · M', ok('Normal'), '18', '5', '18/12 09:10'],
      ['Camiseta Na Brasa Preta · G', ok('Normal'), '14', '5', '18/12 09:10'],
      ['Boné Brasa', warn('Baixo'), '8', '10', '17/12 15:42'],
      ['Moletom Liderança · G', warn('Baixo'), '3', '5', '16/12 18:20'],
      ['Garrafa térmica NB', bad('Sem estoque'), '0', '5', '12/12 11:00'],
    ],
  },
  '/reports': {
    overline: 'Indicadores',
    title: 'Relatórios',
    filters: ['Últimos 30 dias', 'Este mês', 'Mês passado', 'Este ano'],
    stats: [
      ['Intenções de compra', '87'],
      ['Valor potencial', 'R$ 52.430,00'],
      ['Novos clientes', '64'],
    ],
    tableTitle: 'Mais pedidos',
    columns: ['Produto', { label: 'Unidades', align: 'right' }, { label: 'Pedidos', align: 'right' }, { label: 'Valor potencial', align: 'right' }],
    rows: [
      ['Camiseta Na Brasa Preta', '61', '48', 'R$ 7.869,00'],
      ['Moletom Liderança', '27', '25', 'R$ 7.803,00'],
      ['Livro Homem 360', '40', '36', 'R$ 3.196,00'],
      ['Boné Brasa', '22', '20', 'R$ 2.178,00'],
    ],
  },

  /* ---------------- Área de membros ---------------- */
  '/courses': {
    rowActions: ['Editar curso', 'Trocar imagem', 'Remover imagem', 'Novo módulo', 'Editar módulo', 'Excluir módulo', 'Nova aula', 'Editar aula', 'Excluir aula', 'Enviar vídeo ou arquivo da aula', 'Anexar material da aula', 'Reordenar cursos, módulos e aulas'],
    overline: 'Área de membros',
    title: 'Cursos',
    actions: [{ label: 'Novo curso' }],
    columns: ['Curso', { label: 'Módulos', align: 'right' }, { label: 'Aulas', align: 'right' }, { label: 'Alunos', align: 'right' }, 'Status'],
    rows: [
      ['Liderança Na Brasa', '6', '32', '412', ok('Publicado')],
      ['Homem 360 · Fundamentos', '4', '21', '958', ok('Publicado')],
      ['Finanças do Homem', '5', '18', '233', ok('Publicado')],
      ['Paternidade Presente', '3', '9', '0', neutral('Rascunho')],
    ],
  },
  '/students': {
    rowActions: ['Ativar ou revogar matrícula', 'Liberar acesso a curso', 'Reenviar e-mail de acesso'],
    overline: 'Área de membros',
    title: 'Alunos',
    actions: [{ label: 'Importar planilha', path: '/students/import' }, { label: 'Matricular aluno' }],
    filters: ['Todos', 'Ativos', 'Expirados', 'Revogados'],
    columns: ['Aluno', 'Curso', 'Situação', 'Acesso'],
    rows: [
      ['Rafael Souza', 'Liderança Na Brasa', ok('Ativo'), 'até 18/12/2027'],
      ['Bruno Almeida', 'Homem 360 · Fundamentos', ok('Ativo'), 'Sem prazo'],
      ['Lucas Ferreira', 'Finanças do Homem', warn('Expirado'), 'até 30/11/2026'],
      ['Thiago Martins', 'Liderança Na Brasa', ok('Ativo'), 'até 02/03/2027'],
      ['Diego Ribeiro', 'Homem 360 · Fundamentos', bad('Revogado'), '—'],
    ],
  },
  '/students/import': {
    overline: 'Alunos',
    title: 'Importar planilha',
    note: 'A planilha precisa das colunas nome, e-mail e telefone. Quem já tem conta é só matriculado; quem não tem recebe convite por e-mail.',
    form: [
      { label: 'Curso', options: ['Liderança Na Brasa', 'Homem 360 · Fundamentos', 'Finanças do Homem'] },
      { label: 'Dias de acesso (vazio = sem prazo)', placeholder: '365' },
      { label: 'Planilha', file: 'Arraste o .csv ou .xlsx ou clique para escolher' },
    ],
    submit: ['Importar'],
  },
  '/library': {
    rowActions: ['Editar material', 'Trocar capa', 'Excluir material'],
    overline: 'Área de membros',
    title: 'Biblioteca',
    actions: [{ label: 'Novo material', path: '/library/new' }],
    filters: ['Todos', 'PDF', 'Vídeo', 'Áudio', 'Link'],
    columns: ['Material', 'Acesso', 'Status'],
    rows: [
      ['Plano de leitura · 30 dias (PDF)', 'Assinantes', ok('Publicado')],
      ['Aula aberta: O homem que lidera (vídeo)', 'Gratuito', ok('Publicado')],
      ['Podcast Na Brasa #24 (áudio)', 'Assinantes', ok('Publicado')],
      ['Planilha de orçamento familiar', 'Curso Finanças do Homem', neutral('Rascunho')],
    ],
  },
  '/library/new': {
    overline: 'Biblioteca',
    title: 'Novo material',
    form: [
      { label: 'Título', placeholder: 'Ex.: Plano de leitura · 30 dias' },
      { label: 'Tipo', options: ['PDF', 'Vídeo', 'Áudio', 'Link'], half: true },
      { label: 'Acesso', options: ['Assinantes', 'Gratuito', 'Alunos de um curso'], half: true },
      { label: 'Descrição', textarea: true },
      { label: 'Arquivo', file: 'Arraste o arquivo ou clique para escolher' },
    ],
    submit: ['Salvar rascunho', 'Publicar'],
  },
  '/showcase': {
    rowActions: ['Editar coleção', 'Adicionar item', 'Remover item', 'Reordenar itens', 'Reordenar coleções', 'Excluir coleção'],
    overline: 'Área de membros',
    title: 'Vitrine',
    note: 'Coleções exibidas na entrada da área de membros, na ordem abaixo.',
    actions: [{ label: 'Nova coleção' }],
    columns: ['Coleção', { label: 'Itens', align: 'right' }, { label: 'Ordem', align: 'right' }, 'Situação'],
    rows: [
      ['Comece por aqui', '4', '1', ok('Visível')],
      ['Liderança', '7', '2', ok('Visível')],
      ['Podcasts recentes', '12', '3', ok('Visível')],
      ['Bastidores da Imersão', '5', '4', neutral('Oculta')],
    ],
  },
  '/subscribers': {
    rowActions: ['Mudar plano', 'Conceder assinatura', 'Encerrar assinatura'],
    overline: 'Área de membros',
    title: 'Assinantes',
    filters: ['Todas', 'Ativas', 'Em atraso', 'Canceladas', 'Encerradas'],
    columns: ['Assinante', 'Status', 'Origem', 'Desde', 'Pago até', { label: 'Valor', align: 'right' }],
    rows: [
      ['Rafael Souza', ok('Ativa'), 'Site · PagBank', '03/2026', '18/01/2027', 'R$ 49,90'],
      ['Bruno Almeida', ok('Ativa'), 'App Store', '07/2026', '07/01/2027', 'R$ 54,90'],
      ['Lucas Ferreira', warn('Em atraso'), 'Google Play', '05/2026', '10/12/2026', 'R$ 54,90'],
      ['Thiago Martins', bad('Cancelada'), 'Site · PagBank', '01/2026', '01/12/2026', 'R$ 49,90'],
    ],
  },

  /* ---------------- App ---------------- */
  '/mentorship': {
    rowActions: ['Editar turma', 'Adicionar mentor', 'Matricular membro', 'Criar convite', 'Encontros e materiais', 'Exercícios e correções'],
    overline: 'App · Mentoria',
    title: 'Turmas',
    actions: [{ label: 'Nova turma' }],
    columns: ['Turma', 'Programa', 'Início', { label: 'Membros', align: 'right' }, 'Situação'],
    rows: [
      ['Turma Outubro', 'Mentoria Na Brasa', '06/10/2026', '38', ok('Em andamento')],
      ['Turma Janeiro', 'Mentoria Na Brasa', '12/01/2027', '22', neutral('Inscrições')],
      ['Turma Julho', 'Mentoria Na Brasa', '07/07/2026', '41', neutral('Encerrada')],
    ],
  },
  '/community': {
    rowActions: ['Editar círculo', 'Membros e papéis', 'Moderar denúncias', 'Banir membro'],
    overline: 'App · Comunidade',
    title: 'Círculos e moderação',
    actions: [{ label: 'Novo círculo' }],
    columns: ['Círculo', 'Quem vê', { label: 'Publicações', align: 'right' }, { label: 'Denúncias', align: 'right' }, 'Situação'],
    rows: [
      ['Comunidade', 'Todos os membros', '1.284', bad('2'), ok('Ativo')],
      ['Turma Outubro', 'Turma', '412', '0', ok('Ativo')],
      ['Pais Na Brasa', 'Assinantes', '236', '0', ok('Ativo')],
      ['Avisos da equipe', 'Todos os membros', '57', '0', neutral('Só equipe publica')],
    ],
  },
  '/events': {
    rowActions: ['Editar evento', 'Programação', 'Palestrantes', 'Tipos de ingresso', 'Emitir ingresso', 'Fazer check-in', 'Entregar kit', 'Escalar equipe', 'Copiar estrutura de outro evento'],
    overline: 'App · Imersões',
    title: 'Eventos',
    actions: [{ label: 'Novo evento' }],
    stats: (d) => {
      const a = d.auditorium
      if (!a) return null
      return [
        ['Próximo evento', a.event.title],
        ['Ingressos vendidos', `${num(a.ticketsSold)} / ${a.capacity ?? '∞'}`],
        ['Faturamento', formatBRL(a.revenueCents)],
      ]
    },
    columns: ['Evento', 'Quando', 'Cidade', 'Ingressos', 'Situação'],
    rows: (d) => [
      [
        'Imersão Na Brasa · 3ª edição',
        '16/01/2027',
        'São Paulo',
        d.auditorium ? `${num(d.auditorium.ticketsSold)} / ${d.auditorium.capacity}` : '—',
        ok('Publicado'),
      ],
      ['Encontro de Líderes', '22/03/2027', 'Belo Horizonte', '0 / 80', neutral('Rascunho')],
      ['Imersão Na Brasa · 2ª edição', '14/09/2026', 'São Paulo', '150 / 150', neutral('Arquivado')],
    ],
  },
  '/homem360': {
    rowActions: ['Editar Palavra do Dia', 'Excluir'],
    overline: 'App · Homem 360',
    title: 'Conteúdo diário',
    filters: ['Palavra do Dia', 'Desafios', 'Ofertas da tela de Planos'],
    actions: [{ label: 'Nova Palavra do Dia' }],
    columns: ['Data', 'Referência', 'Capítulo do dia'],
    rows: [
      ['18/12/2026', 'Provérbios 27:17', 'Provérbios 27'],
      ['19/12/2026', 'Josué 1:9', 'Josué 1'],
      ['20/12/2026', 'Salmos 112:1', 'Salmos 112'],
      ['21/12/2026', '1 Coríntios 16:13', '1 Coríntios 16'],
    ],
  },
  '/notices': {
    overline: 'App · Comunicação',
    title: 'Avisos',
    form: [
      { label: 'Público', options: ['Todos os usuários ativos', 'Assinantes com acesso', 'Uma turma da mentoria'] },
      { label: 'Turma (se público for turma)', options: ['—', 'Turma Outubro', 'Turma Janeiro'] },
      { label: 'Título', placeholder: 'Ex.: Ingressos da Imersão abertos' },
      { label: 'Abrir no app (opcional)', options: ['—', 'Eventos', 'Comunidade', 'Homem 360'] },
      { label: 'Mensagem', textarea: true },
    ],
    submit: ['Enviar aviso'],
    tableTitle: 'Enviados',
    columns: ['Título', 'Público', 'Enviado em', { label: 'Alcance', align: 'right' }],
    rows: [
      ['Ingressos da Imersão abertos', 'Todos os usuários ativos', '15/12 10:00', '2.904'],
      ['Encontro da turma amanhã', 'Turma Outubro', '12/12 18:30', '38'],
    ],
  },

  /* ---------------- Financeiro ---------------- */
  '/finance': {
    overline: 'Financeiro',
    title: 'Resumo',
    filters: ['Este mês', 'Mês passado', 'Últimos 3 meses', 'Este ano'],
    stats: (d) =>
      d.finance && [
        ['Receitas', formatBRL(d.finance.totals.income)],
        ['Despesas', formatBRL(d.finance.totals.expense)],
        ['Resultado', formatBRL(d.finance.totals.balance)],
      ],
    tableTitle: 'Por centro de custo',
    columns: ['Centro de custo', { label: 'Receitas', align: 'right' }, { label: 'Despesas', align: 'right' }, { label: 'Resultado', align: 'right' }],
    rows: [
      ['Loja', 'R$ 38.900,00', 'R$ 12.300,00', 'R$ 26.600,00'],
      ['Imersões', 'R$ 47.200,00', 'R$ 18.700,00', 'R$ 28.500,00'],
      ['Área de membros', 'R$ 18.400,00', 'R$ 4.900,00', 'R$ 13.500,00'],
      ['Administrativo', 'R$ 0,00', 'R$ 5.300,00', '−R$ 5.300,00'],
    ],
  },
  '/finance/entries': {
    rowActions: ['Editar lançamento', 'Anexar comprovante', 'Ver comprovante', 'Remover comprovante', 'Excluir lançamento'],
    overline: 'Financeiro',
    title: 'Lançamentos',
    actions: [{ label: 'Novo lançamento' }],
    filters: ['Todos', 'Receitas', 'Despesas'],
    columns: ['Data', 'Descrição', 'Tipo', 'Centro de custo', 'Categoria', { label: 'Valor', align: 'right' }],
    rows: [
      ['18/12', 'Ingressos Imersão · lote 2', ok('Receita'), 'Imersões', 'Ingressos', 'R$ 9.600,00'],
      ['17/12', 'Fornecedor camisetas', bad('Despesa'), 'Loja', 'Mercadoria', 'R$ 4.250,00'],
      ['16/12', 'Assinaturas do mês', ok('Receita'), 'Área de membros', 'Assinaturas', 'R$ 6.120,00'],
      ['15/12', 'Aluguel do auditório', bad('Despesa'), 'Imersões', 'Estrutura', 'R$ 7.000,00'],
      ['14/12', 'Vendas da loja · semana', ok('Receita'), 'Loja', 'Vendas', 'R$ 3.890,00'],
    ],
  },
  '/finance/payments': {
    rowActions: ['Sincronizar com o PagBank', 'Estornar pagamento'],
    overline: 'Financeiro',
    title: 'Pagamentos',
    filters: ['Todos', 'Pagos', 'Aguardando', 'Recusados', 'Estornados', 'Expirados'],
    columns: ['Data', 'Cliente', 'Compra', 'Forma', 'Status', { label: 'Valor', align: 'right' }],
    rows: [
      ['18/12 14:30', 'Rafael Souza', 'Pedido #1042', 'PIX', ok('Pago'), 'R$ 489,00'],
      ['18/12 11:12', 'Bruno Almeida', 'Pedido #1041', 'Cartão', warn('Aguardando'), 'R$ 129,00'],
      ['17/12 19:44', 'Lucas Ferreira', 'Pedido #1040', 'Cartão', ok('Pago'), 'R$ 418,00'],
      ['16/12 10:35', 'Diego Ribeiro', 'Pedido #1038', 'Cartão', bad('Recusado'), 'R$ 612,90'],
      ['15/12 09:02', 'Gustavo Lima', 'Pedido #1036', 'PIX', neutral('Expirado'), 'R$ 99,00'],
    ],
  },

  /* ---------------- Configurações ---------------- */
  '/subscriptions': {
    rowActions: ['Editar plano', 'Acesso por módulo', 'Ativar ou desativar plano'],
    overline: 'Configurações',
    title: 'Assinaturas',
    actions: [{ label: 'Novo plano' }],
    tableTitle: 'Planos',
    columns: ['Plano', { label: 'Preço por mês', align: 'right' }, { label: 'Assinantes', align: 'right' }, 'Situação'],
    rows: [
      ['Membro Na Brasa · mensal', 'R$ 49,90', '612', ok('Ativo')],
      ['Membro Na Brasa · anual', 'R$ 41,58', '288', ok('Ativo')],
      ['Homem 360 (app)', 'R$ 54,90', '384', ok('Ativo')],
    ],
  },
  '/settings': {
    overline: 'Sistema',
    title: 'Configurações',
    links: [
      { label: 'Usuários', path: '/settings/users', icon: 'users', desc: 'Quem acessa o painel e com qual papel' },
      { label: 'Centros de custo', path: '/settings/centers', icon: 'pie', desc: 'Divisão dos lançamentos financeiros' },
      { label: 'Categorias financeiras', path: '/settings/categories', icon: 'folder', desc: 'Tipos de receita e despesa' },
    ],
  },
  '/settings/users': {
    rowActions: ['Editar usuário', 'Mudar papel', 'Desativar acesso'],
    overline: 'Configurações',
    title: 'Usuários',
    actions: [{ label: 'Convidar admin' }],
    filters: ['Todos', 'Clientes', 'Admins', 'Super admins'],
    columns: ['Nome', 'E-mail', 'Papel', 'Situação', 'Cadastro'],
    rows: [
      ['Ana Ribeiro', 'ana@nabrasa…', neutral('Super admin'), ok('Ativo'), '02/2026'],
      ['Carlos Mendes', 'carlos@nabrasa…', neutral('Admin'), ok('Ativo'), '04/2026'],
      ['Rafael Souza', 'rafael@…', neutral('Cliente'), ok('Ativo'), '03/2026'],
      ['Equipe Loja', 'loja@nabrasa…', neutral('Admin'), bad('Desativado'), '01/2026'],
    ],
  },
  '/settings/centers': {
    rowActions: ['Editar centro de custo', 'Ativar ou desativar'],
    overline: 'Configurações',
    title: 'Centros de custo',
    actions: [{ label: 'Novo centro de custo' }],
    columns: ['Centro de custo', { label: 'Lançamentos', align: 'right' }, 'Situação'],
    rows: [
      ['Loja', '214', ok('Ativo')],
      ['Imersões', '96', ok('Ativo')],
      ['Área de membros', '58', ok('Ativo')],
      ['Administrativo', '41', ok('Ativo')],
    ],
  },
  '/settings/categories': {
    rowActions: ['Editar categoria financeira', 'Ativar ou desativar'],
    overline: 'Configurações',
    title: 'Categorias financeiras',
    actions: [{ label: 'Nova categoria' }],
    columns: ['Categoria', 'Tipo', 'Situação'],
    rows: [
      ['Vendas', ok('Receita'), ok('Ativa')],
      ['Ingressos', ok('Receita'), ok('Ativa')],
      ['Assinaturas', ok('Receita'), ok('Ativa')],
      ['Mercadoria', bad('Despesa'), ok('Ativa')],
      ['Estrutura', bad('Despesa'), ok('Ativa')],
    ],
  },
}
