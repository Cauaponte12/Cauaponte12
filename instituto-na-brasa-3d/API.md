# Painel 3D — ligação com o admin da Na Brasa

O painel 3D lê a API do painel administrador (`nabrasa-admin`, `/api/v1/admin/*`). O formato de
cada rota está em `docs/API.md` daquele repositório.

| Rota | Onde aparece no 3D | Situação |
|---|---|---|
| `GET /admin/dashboard` | Caixa "Visão geral" e sala Loja | já existe no admin |
| `GET /admin/finance/summary` | Sala Financeiro (saldo, entradas, saídas do mês) | já existe no admin |
| `GET /admin/events/auditorium` | Auditório (ocupação, ingressos, faturamento, cadeiras) | nova, no branch `claude/painel-3d-auditorio` do admin, ainda não enviada |

## Configuração

```bash
VITE_API_BASE=/api/v1 VITE_ADMIN_URL=https://admin.nabrasaimersao.com.br npm run build
```

- `VITE_API_BASE`: dentro do próprio admin use `/api/v1`, assim o navegador já manda o cookie da
  sessão do admin. Sem ela, o painel usa dados simulados nos mesmos formatos da API.
- `VITE_ADMIN_URL`: endereço usado nos links "Abrir no painel".

Cada rota é buscada de novo a cada 8 segundos e falha sozinha: o selo do topo mostra quantas rotas
deram erro, e o resto continua na tela.

## Salas e módulos do admin

Os setores são as seções do menu do admin (`admin/src/components/layout/admin-shell.tsx`). Todos os
22 itens do menu estão ligados a uma sala (o Dashboard, à caixa "Visão geral"), mais as páginas
fora do menu: usuários, centros de custo, categorias financeiras, importar alunos, novo produto e
novo material. A lista fica em `src/rooms.js`.

O banco não guarda número de assento, então o auditório pinta as cadeiras vendidas a partir da
fileira da frente.
