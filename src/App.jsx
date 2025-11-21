import React, { useMemo, useState } from 'react'
import tiers from './pearlTiers'

// itemsmin.json is in project root
import itemsData from '../itemsmin.json'

function getNumericValue(item) {
  const maybe = item.value ?? item.price ?? item.sell ?? item.buy
  const n = Number(maybe)
  return Number.isFinite(n) ? n : null
}

function groupItemsByTier(items, tiers) {
  const result = {}
  for (const t of tiers) result[t.name] = []

  for (const [id, item] of Object.entries(items)) {
    const val = getNumericValue(item)
    if (val == null || item.name == "null") continue // skip null named items or non-numeric values

    // Find first tier that matches range
    const tier = tiers.find(t => {
      const minOk = (t.min == null) || (val >= t.min)
      const maxOk = (t.max == null) || (val <= t.max)
      return minOk && maxOk
    })
    if (tier) result[tier.name].push({ id, name: item.name ?? id, value: val })
  }
  return result
}

function sortItems(list, sortBy) {
  const copy = [...list]
  if (sortBy === 'value-asc') copy.sort((a, b) => a.value - b.value)
  else if (sortBy === 'value-desc') copy.sort((a, b) => b.value - a.value)
  else if (sortBy === 'name-asc') copy.sort((a, b) => a.name.localeCompare(b.name))
  else if (sortBy === 'name-desc') copy.sort((a, b) => b.name.localeCompare(a.name))
  return copy
}

export default function App() {
  const [filter, setFilter] = useState('')
  const [sortBy, setSortBy] = useState('value-asc')
  const [collapsed, setCollapsed] = useState({})

  const grouped = useMemo(() => groupItemsByTier(itemsData, tiers), [])

  const toggleCollapsed = name => setCollapsed(c => ({ ...c, [name]: !c[name] }))

  return (
    <div className="container">
      <h1>Pearl Value Viewer</h1>
      <div className="controls">
        <label>Filter: <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="name or id" /></label>
        <label>Sort: 
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="value-asc">Value ↑</option>
            <option value="value-desc">Value ↓</option>
            <option value="name-asc">Name A→Z</option>
            <option value="name-desc">Name Z→A</option>
          </select>
        </label>
      </div>

      {tiers.map(t => {
        const items = grouped[t.name] || []
        const filtered = items.filter(it => it.name.toLowerCase().includes(filter.toLowerCase()) || it.id.toLowerCase().includes(filter.toLowerCase()))
        const sorted = sortItems(filtered, sortBy)
        const isCollapsed = !!collapsed[t.name]
        return (
          <section key={t.name} className="tier">
            <h2>
              <button className="collapse-btn" onClick={() => toggleCollapsed(t.name)} aria-expanded={!isCollapsed}>{isCollapsed ? '▶' : '▼'}</button>
              {t.name} <small>({t.min ?? '—'} — {t.max ?? '—'})</small>
              <span className="count">{items.length}</span>
            </h2>
            {!isCollapsed && (
              <ul>
                {sorted.map(it => (
                  <li key={it.id}>
                    <a className="item-link" href={`https://oldschool.runescape.wiki/w/Special:Lookup?type=item&id=${encodeURIComponent(it.id)}`} target="_blank" rel="noopener noreferrer">{it.name}</a>
                    <span className="val">{it.value.toLocaleString()}</span>
                  </li>
                ))}
                {sorted.length === 0 && <li className="muted">No items</li>}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
