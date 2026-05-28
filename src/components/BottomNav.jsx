import { Map, Activity, BookOpen } from 'lucide-react'
import { motion } from 'framer-motion'

const TABS = [
  { id: 'map',      Icon: Map,      label: 'Карта' },
  { id: 'node',     Icon: Activity, label: 'Буй' },
  { id: 'tutorial', Icon: BookOpen, label: 'Сборка' },
]

export default function BottomNav({ activeTab, onChange }) {
  const activeIndex = TABS.findIndex(t => t.id === activeTab)
  const tabWidth = 100 / TABS.length

  return (
    <nav className="bottom-nav">
      {/* Sliding indicator line */}
      <motion.div
        className="nav-indicator"
        animate={{ left: `calc(${activeIndex * tabWidth}% + ${tabWidth / 2}% - 16px)` }}
        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
      />

      {TABS.map(({ id, Icon, label }) => {
        const active = activeTab === id
        return (
          <button
            key={id}
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => onChange(id)}
          >
            <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
