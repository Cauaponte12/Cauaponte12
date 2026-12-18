import { useState } from 'react'
import Icon from './Icon.jsx'
import { PAGES } from './pages.js'
import { locate } from './nav.js'

function Cell({ v }) {
  if (v && typeof v === 'object') return <span className={`badge ${v.t}`}>{v.b}</span>
  return v
}

function Table({ columns, rows, title }) {
  const cols = columns.map((c) => (typeof c === 'string' ? { label: c } : c))
  return (
    <section className="card">
      {title && <h3 className="card-title">{title}</h3>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.label} className={c.align === 'right' ? 'r' : ''}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j} className={cols[j]?.align === 'right' ? 'r' : ''}>
                    <Cell v={v} />
                  </td>
                ))}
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

export default function ModulePage({ path, data, go }) {
  const page = PAGES[path]
  const loc = locate(path)
  const [filter, setFilter] = useState(0)
  const [toast, setToast] = useState(null)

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

  const stats = typeof page.stats === 'function' ? page.stats(data) : page.stats
  const rows = typeof page.rows === 'function' ? page.rows(data) : page.rows
  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }

  return (
    <div className="page">
      <nav className="crumbs" aria-label="Caminho">
        <button onClick={() => go('/')}>Início</button>
        <span>›</span>
        <span>{loc.section.label}</span>
        {loc.trail.map((t, i) => (
          <span key={t.path} className="crumb">
            <span>›</span>
            {i < loc.trail.length - 1 ? (
              <button onClick={() => go(t.path)}>{t.label}</button>
            ) : (
              <b>{page.title}</b>
            )}
          </span>
        ))}
      </nav>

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

      {page.note && <p className="note">{page.note}</p>}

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

      {page.columns && <Table columns={page.columns} rows={rows} title={page.tableTitle} />}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  )
}
