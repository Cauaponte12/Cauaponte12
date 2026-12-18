import { useState } from 'react'
import Icon from './Icon.jsx'
import { PAGES } from './pages.js'
import { locate } from './nav.js'

const resolve = (v, data) => (typeof v === 'function' ? v(data) : v)
const cellText = (v) => (v && typeof v === 'object' ? v.b : v)
const normCols = (columns) => columns.map((c) => (typeof c === 'string' ? { label: c } : c))

function Cell({ v }) {
  if (v && typeof v === 'object') return <span className={`badge ${v.t}`}>{v.b}</span>
  return v
}

function Table({ columns, rows, title, link, onRow, go }) {
  const cols = normCols(columns)
  return (
    <section className="card">
      {(title || link) && (
        <div className="card-head">
          {title && <h3 className="card-title">{title}</h3>}
          {link && (
            <button className="text-link" onClick={() => go(link.path)}>
              {link.label} →
            </button>
          )}
        </div>
      )}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.label} className={c.align === 'right' ? 'r' : ''}>
                  {c.label}
                </th>
              ))}
              {onRow && <th aria-label="Abrir" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={onRow ? 'clickable' : ''} onClick={onRow ? () => onRow(i) : undefined}>
                {r.map((v, j) => (
                  <td key={j} className={cols[j]?.align === 'right' ? 'r' : ''}>
                    <Cell v={v} />
                  </td>
                ))}
                {onRow && (
                  <td className="r open">
                    <Icon name="arrow" size={16} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Form({ fields, submit, onSubmit }) {
  return (
    <form
      className="card form"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      {fields.map((f) => (
        <label key={f.label} className={f.half ? 'half' : ''}>
          <span>{f.label}</span>
          {f.options ? (
            <select>
              {f.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : f.textarea ? (
            <textarea rows={4} />
          ) : f.file ? (
            <div className="drop">
              <Icon name="upload" />
              {f.file}
            </div>
          ) : (
            <input placeholder={f.placeholder} />
          )}
        </label>
      ))}
      <div className="form-actions">
        {submit.map((s, i) => (
          <button key={s} type="submit" className={i === submit.length - 1 ? 'btn primary' : 'btn'}>
            {s}
          </button>
        ))}
      </div>
    </form>
  )
}

function Crumbs({ loc, title, go }) {
  return (
    <nav className="crumbs" aria-label="Caminho">
      <button onClick={() => go('/')}>Início</button>
      {loc.section.id !== 'dashboard' && (
        <>
          <span>›</span>
          <span>{loc.section.label}</span>
        </>
      )}
      {loc.trail.map((t, i) => (
        <span key={t.path} className="crumb">
          <span>›</span>
          {i < loc.trail.length - 1 ? (
            <button onClick={() => go(t.path)}>{t.label || PAGES[t.path]?.title}</button>
          ) : (
            <b>{title}</b>
          )}
        </span>
      ))}
    </nav>
  )
}

// tela de detalhe de uma linha: os campos da linha e todas as ações reais daquela tela
function Detail({ loc, data, go, flash }) {
  const list = PAGES[loc.detailOf]
  const rows = resolve(list.rows, data) || []
  const row = rows[loc.index]
  if (!row) return <p className="note">Item não encontrado.</p>
  const cols = normCols(list.columns)
  const title = cellText(row[0])
  return (
    <div className="page">
      <Crumbs loc={loc} title={title} go={go} />
      <header className="page-head">
        <div>
          <small className="overline">{list.title}</small>
          <h1 className="page-title">{title}</h1>
        </div>
        <button className="btn" onClick={() => go(loc.detailOf)}>
          Voltar para {list.title.toLowerCase()}
        </button>
      </header>
      <section className="card">
        <dl className="fields">
          {cols.slice(1).map((c, j) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>
                <Cell v={row[j + 1]} />
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {list.rowActions && (
        <section className="card">
          <h3 className="card-title">Ações</h3>
          <div className="action-grid">
            {list.rowActions.map((a, i) => (
              <button
                key={a}
                className={i === 0 ? 'btn primary' : 'btn'}
                onClick={() => flash(`Protótipo: "${a}" abre aqui, sem sair do site.`)}
              >
                {a}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default function ModulePage({ path, data, go }) {
  const loc = locate(path)
  const page = PAGES[loc?.detailOf ? loc.detailOf : path]
  const [filter, setFilter] = useState(0)
  const [toast, setToast] = useState(null)
  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }

  if (!page || !loc) {
    return (
      <div className="page">
        <h1 className="page-title">Página não encontrada</h1>
        <button className="btn" onClick={() => go('/')}>
          Voltar ao início
        </button>
      </div>
    )
  }

  const toastEl = toast && (
    <div className="toast" role="status">
      {toast}
    </div>
  )

  if (loc.detailOf) {
    return (
      <>
        <Detail loc={loc} data={data} go={go} flash={flash} />
        {toastEl}
      </>
    )
  }

  // a tabela pode vir de outra tela (o Dashboard mostra os pedidos recentes)
  const source = page.rowsFrom ? PAGES[page.rowsFrom] : page
  const listPath = page.rowsFrom || path
  const stats = resolve(page.stats, data)
  const cards = resolve(page.cards, data)
  const rows = resolve(source.rows, data)
  const onRow = source.rowActions ? (i) => go(`${listPath}/${i + 1}`) : null

  return (
    <div className="page">
      <Crumbs loc={loc} title={page.title} go={go} />

      <header className="page-head">
        <div>
          <small className="overline">{page.overline}</small>
          <h1 className="page-title">{page.title}</h1>
        </div>
        {page.actions && (
          <div className="page-actions">
            {page.actions.map((a, i) => (
              <button
                key={a.label}
                className={i === page.actions.length - 1 ? 'btn primary' : 'btn'}
                onClick={() => (a.path ? go(a.path) : flash(`Protótipo: "${a.label}" abre o formulário aqui.`))}
              >
                <Icon name="plus" size={16} />
                {a.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {page.filters && (
        <div className="filters" role="tablist">
          {page.filters.map((f, i) => (
            <button key={f} className={i === filter ? 'on' : ''} onClick={() => setFilter(i)}>
              {f}
            </button>
          ))}
        </div>
      )}

      {stats && (
        <div className="stats">
          {stats.map(([k, v]) => (
            <div key={k} className="stat">
              <span>{k}</span>
              <b className="numeral">{v}</b>
            </div>
          ))}
        </div>
      )}

      {page.note && <p className="note">{page.note}</p>}

      {page.links && (
        <div className="links-grid">
          {page.links.map((l) => (
            <button key={l.path} className="link-card" onClick={() => go(l.path)}>
              <Icon name={l.icon} size={22} />
              <b>{l.label}</b>
              <span>{l.desc}</span>
            </button>
          ))}
        </div>
      )}

      {page.guide &&
        page.guide.map((g) => (
          <section key={g.title} className="card">
            {g.eyebrow && <small className="overline">{g.eyebrow}</small>}
            <h3 className="card-title">{g.title}</h3>
            <dl className="guide">
              {g.items.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

      {page.form && (
        <Form fields={page.form} submit={page.submit} onSubmit={() => flash('Protótipo: nada foi salvo.')} />
      )}

      <div className={cards ? 'split' : ''}>
        {source.columns && (
          <Table
            columns={source.columns}
            rows={rows}
            title={page.tableTitle}
            link={page.tableLink}
            onRow={onRow}
            go={go}
          />
        )}
        {cards &&
          cards.map((c) => (
            <section key={c.title} className="card">
              <small className="overline">{c.eyebrow}</small>
              <h3 className="card-title">{c.title}</h3>
              <dl className="fields two">
                {c.items.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd className="numeral big">{v}</dd>
                  </div>
                ))}
              </dl>
              {c.alert && (
                <button className="alert" onClick={() => go(c.alert.path)}>
                  <b>Atenção ao estoque</b>
                  {c.alert.text}
                  <span>Ver →</span>
                </button>
              )}
            </section>
          ))}
      </div>

      {toastEl}
    </div>
  )
}
