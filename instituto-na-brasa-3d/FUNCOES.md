# Conferência de funções: admin atual × admin novo (3D)

Levantado do código do `nabrasa-admin` (`admin/src/app/(dashboard)` e os `actions.ts` de cada tela).
Use esta lista para conferir, na passagem, que nenhuma função ficou para trás.

## Como a passagem garante que nada se perde

No admin de verdade, as telas e ações **não são reescritas**. Muda só o que está em volta delas:

1. O menu lateral atual (`admin-shell.tsx`) é trocado pelo menu do topo em barra arredondada mais o
   submenu lateral, com os mesmos itens e os mesmos endereços.
2. A tela inicial passa a ser a planta 3D. O Dashboard continua no seu endereço (`/dashboard`), agora
   como item do menu do topo.
3. Todas as telas abaixo continuam no mesmo endereço, com o mesmo código, as mesmas ações e as mesmas
   permissões. Por isso, tudo o que funciona hoje continua funcionando.

## Telas (37)

| Seção | Tela | Endereço | No protótipo |
|---|---|---|---|
| — | Dashboard | `/dashboard` | sim |
| Loja | Guia da loja | `/store-guide` | sim |
| Loja | Pedidos | `/orders` | sim |
| Loja | Detalhe do pedido | `/orders/[id]` | sim |
| Loja | Produtos | `/products` | sim |
| Loja | Novo produto | `/products/new` | sim |
| Loja | Detalhe do produto | `/products/[id]` | sim |
| Loja | Categorias | `/categories` | sim |
| Loja | Estoque | `/inventory` | sim |
| Loja | Detalhe do item de estoque | `/inventory/[id]` | sim |
| Loja | Relatórios | `/reports` | sim |
| Área de membros | Cursos | `/courses` | sim |
| Área de membros | Detalhe do curso | `/courses/[id]` | sim |
| Área de membros | Aula | `/courses/[id]/lessons/[lessonId]` | ações no detalhe do curso |
| Área de membros | Alunos | `/students` | sim |
| Área de membros | Importar planilha | `/students/import` | sim |
| Área de membros | Biblioteca | `/library` | sim |
| Área de membros | Novo material | `/library/new` | sim |
| Área de membros | Detalhe do material | `/library/[id]` | sim |
| Área de membros | Vitrine | `/showcase` | sim |
| Área de membros | Assinantes | `/subscribers` | sim |
| App | Mentoria (turmas) | `/mentorship` | sim |
| App | Detalhe da turma | `/mentorship/[id]` | sim |
| App | Comunidade (círculos) | `/community` | sim |
| App | Detalhe do círculo | `/community/[id]` | sim |
| App | Eventos | `/events` | sim |
| App | Detalhe do evento | `/events/[id]` | sim |
| App | Homem 360 | `/homem360` | sim |
| App | Avisos | `/notices` | sim |
| Financeiro | Resumo | `/finance` | sim |
| Financeiro | Lançamentos | `/finance/entries` | sim |
| Financeiro | Pagamentos | `/finance/payments` | sim |
| Configurações | Assinaturas | `/subscriptions` | sim |
| Configurações | Configurações | `/settings` | sim |
| Configurações | Usuários | `/settings/users` | sim |
| Configurações | Detalhe do usuário | `/settings/users/[id]` | sim |
| Configurações | Centros de custo | `/settings/centers` | sim |
| Configurações | Categorias financeiras | `/settings/categories` | sim |

## Ações

| Tela | Ações no admin atual |
|---|---|
| Pedidos | mudar status (em contato, concluído, cancelado) |
| Produtos | criar, editar, destacar na entrada, desativar, variações, tamanhos, enviar, excluir e reordenar fotos, texto alternativo |
| Categorias | criar, editar |
| Estoque | ajustar quantidade, ver movimentações |
| Cursos | criar, editar e reordenar cursos; imagem; criar, editar, excluir e reordenar módulos e aulas; enviar vídeo, arquivo e materiais da aula |
| Alunos | prévia e importação de planilha, liberar acesso, ativar ou revogar matrícula, reenviar e-mail de acesso |
| Biblioteca | enviar arquivo, criar, editar, capa, excluir |
| Vitrine | criar, editar, excluir e reordenar coleções; adicionar, remover e reordenar itens |
| Assinantes | mudar plano, conceder e encerrar assinatura |
| Mentoria | adicionar mentor, matricular membro, criar convite, encontros, exercícios |
| Comunidade | membros e papéis do círculo, moderação |
| Eventos | editar, programação, palestrantes, tipos de ingresso, emitir ingresso, check-in, entrega de kit, escalar equipe, copiar estrutura |
| Homem 360 | Palavra do Dia, desafios, ofertas da tela de planos |
| Avisos | enviar aviso para o público escolhido |
| Lançamentos | criar, editar, excluir, anexar, ver e remover comprovante |
| Pagamentos | sincronizar com o PagBank, estornar |
| Assinaturas | salvar plano, editar plano, acesso por módulo |
| Configurações | centros de custo e categorias financeiras (criar, editar) |
| Usuários | editar usuário, convidar admin |

No protótipo, as ações aparecem como botões no detalhe de cada linha e não gravam nada.
