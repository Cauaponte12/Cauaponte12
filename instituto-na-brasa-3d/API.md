# API do painel 3D — Instituto Na Brasa

O painel 3D lê os dados do painel administrador por duas rotas `GET`, que devolvem JSON.

## Configuração

Defina a URL base da API ao gerar o build:

```bash
VITE_API_BASE=https://admin.nabrasa.com.br/api npm run build
```

Sem `VITE_API_BASE`, o painel usa dados simulados e mostra "Dados simulados" no topo.

As requisições saem com `credentials: 'include'`, para reaproveitar a sessão de quem já está logado no admin. Se a API estiver em outro domínio, ela precisa responder com CORS liberando a origem do painel e com `Access-Control-Allow-Credentials: true`.

O painel busca as duas rotas de novo a cada 8 segundos. Se uma chamada falhar, os últimos dados continuam na tela e o selo do topo mostra "Erro ao atualizar".

## `GET /admin/auditorio/resumo`

Ocupação, ingressos e faturamento do próximo evento do auditório.

```json
{
  "evento": {
    "id": "evt-0127",
    "nome": "Encontro Na Brasa: Liderança",
    "data": "2027-01-16T19:30:00-03:00"
  },
  "capacidade": 150,
  "ingressosVendidos": 118,
  "faturamento": 23600.0,
  "assentosOcupados": [0, 1, 2, 5, 7]
}
```

| Campo | Tipo | Descrição |
|---|---|---|
| `evento.nome` | texto | Nome do próximo evento |
| `evento.data` | data ISO 8601 | Data e hora, com fuso |
| `capacidade` | número | Total de lugares (hoje, 150) |
| `ingressosVendidos` | número | Ingressos vendidos para o evento |
| `faturamento` | número | Total arrecadado com ingressos, em reais |
| `assentosOcupados` | lista de números | Índices das cadeiras vendidas, para pintar a planta |

O índice de cada cadeira é `fileira * 15 + bloco * 5 + posição`. As fileiras vão de 0 (a da frente, junto ao palco) a 9. Os blocos vão de 0 a 2, da esquerda para a direita, olhando para o palco. A posição vai de 0 a 4 dentro do bloco.

Se o sistema de ingressos não marca o assento, envie os índices de 0 até `ingressosVendidos - 1`. Assim a planta preenche a partir da frente.

O painel calcula sozinho a ocupação (%), as vagas livres e o ticket médio.

## `GET /admin/painel/resumo`

Indicadores das outras salas. Cada chave de `salas` é o `id` da sala em `src/rooms.js`: `financeiro`, `dev`, `cozinha`, `loja`, `reuniao`, `atendimento` e `estudio`.

```json
{
  "atualizadoEm": "2026-12-18T16:20:00-03:00",
  "salas": {
    "financeiro": {
      "kpi": { "label": "Faturamento do mês", "value": "R$ 104,5 mil", "alert": "3 boletos vencidos" },
      "metricas": [
        { "label": "A receber", "value": "R$ 32.800" },
        { "label": "Boletos vencidos", "value": "3" }
      ]
    }
  }
}
```

| Campo | Onde aparece |
|---|---|
| `kpi.value` | Número grande do cartão flutuante e da barra de baixo |
| `kpi.label` | Texto abaixo do número no cartão |
| `kpi.alert` | Selo vermelho no cartão e bolinha na barra de baixo; `null` esconde o alerta |
| `metricas` | Lista de indicadores no painel lateral, quando a sala é clicada |

Os valores já vêm formatados como texto, para o backend decidir a unidade de cada indicador. Uma sala que não vier na resposta continua com os valores de `src/rooms.js`.
