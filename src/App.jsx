import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import BottomNav from './components/BottomNav'
import MapScreen from './screens/MapScreen'
import NodeScreen from './screens/NodeScreen'
import TutorialScreen from './screens/TutorialScreen'
import 'leaflet/dist/leaflet.css'

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' } },
}

function StatusBar() {
  const now = new Date()
  const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  return (
    <div className="status-bar">
      <span className="status-bar-time">{time}</span>
      <div className="status-bar-icons">
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <rect x="0" y="4" width="3" height="8" rx="1"/>
          <rect x="4.5" y="2.5" width="3" height="9.5" rx="1"/>
          <rect x="9" y="1" width="3" height="11" rx="1"/>
          <rect x="13.5" y="0" width="2.5" height="12" rx="1"/>
        </svg>
        <svg width="16" height="12" viewBox="0 0 24 18" fill="currentColor">
          <path d="M12 3.5C8.3 3.5 5 5 2.6 7.5L0 5C3.1 2 7.3 0 12 0s8.9 2 12 5l-2.6 2.5C19 5 15.7 3.5 12 3.5z"/>
          <path d="M12 10c-2 0-3.8.8-5.1 2L4 9.5C5.9 7.6 8.8 6.5 12 6.5s6.1 1.1 8 3L17.1 12C15.8 10.8 14 10 12 10z"/>
          <circle cx="12" cy="15" r="3"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor"/>
          <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor"/>
          <path d="M23 4v4a2 2 0 000-4z" fill="currentColor"/>
        </svg>
      </div>
    </div>
  )
}

export default function App() {
  const [activeTab, setActiveTab] = useState('map')
  const [selectedNodeId, setSelectedNodeId] = useState(null)

  const handleNodeSelect = (id) => {
    setSelectedNodeId(id)
    setActiveTab('node')
  }

  const renderScreen = () => {
    switch (activeTab) {
      case 'map':      return <MapScreen onNodeSelect={handleNodeSelect} />
      case 'node':     return <NodeScreen nodeId={selectedNodeId} onBack={() => setActiveTab('map')} />
      case 'tutorial': return <TutorialScreen />
      default:         return <MapScreen onNodeSelect={handleNodeSelect} />
    }
  }

  return (
    <div className="mobile-shell">
      <StatusBar />
      <div className="scroll-area">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </div>
      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </div>
  )
}
