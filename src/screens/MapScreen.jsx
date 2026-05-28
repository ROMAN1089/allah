import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { motion } from 'framer-motion'
import { Waves, AlertTriangle, CheckCircle, Radio } from 'lucide-react'

// Fix default marker icons for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom marker factory
function createNodeIcon(status) {
  const color = status === 'online' ? '#059669' : status === 'warn' ? '#d97706' : '#94a3b8'
  const ring  = status === 'online' ? '#d1fae5'  : status === 'warn' ? '#fef3c7'  : '#f1f5f9'
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
        <div style="
          position:absolute;
          width:36px;height:36px;
          border-radius:50%;
          background:${ring};
          border:2px solid ${color};
          ${status === 'online' ? 'animation:pulse-ring 2s ease-in-out infinite;' : ''}
        "></div>
        <div style="
          width:14px;height:14px;
          border-radius:50%;
          background:${color};
          border:2px solid white;
          box-shadow:0 2px 6px rgba(0,0,0,0.2);
          z-index:1;
        "></div>
      </div>
      <style>
        @keyframes pulse-ring {
          0%,100% { transform:scale(1); opacity:1; }
          50% { transform:scale(1.2); opacity:0.5; }
        }
      </style>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  })
}

const NODES = [
  { id: 1, name: 'Школа №4, Сочи',          lat: 43.585, lng: 39.723, status: 'online', temp: 19.2, ph: 8.1, tds: 380, turbidity: 4 },
  { id: 2, name: 'Школа №12, Геленджик',     lat: 44.561, lng: 38.077, status: 'online', temp: 18.5, ph: 8.0, tds: 395, turbidity: 7 },
  { id: 3, name: 'Школа №3, Анапа',          lat: 44.895, lng: 37.316, status: 'warn',   temp: 17.8, ph: 7.7, tds: 610, turbidity: 38 },
  { id: 4, name: 'Школа №7, Новороссийск',   lat: 44.723, lng: 37.769, status: 'online', temp: 18.9, ph: 8.2, tds: 370, turbidity: 5 },
  { id: 5, name: 'Школа №9, Туапсе',         lat: 44.105, lng: 39.079, status: 'offline', temp: '--',  ph: '--', tds: '--', turbidity: '--' },
]

function MapFitter({ nodes }) {
  const map = useMap()
  useEffect(() => {
    const bounds = L.latLngBounds(nodes.map(n => [n.lat, n.lng]))
    map.fitBounds(bounds, { padding: [40, 40] })
  }, [])
  return null
}

function NodeCard({ node, onSelect }) {
  const statusConfig = {
    online:  { label: 'Онлайн',  cls: 'badge-ok',    Icon: CheckCircle },
    warn:    { label: 'Аномалия',cls: 'badge-warn',   Icon: AlertTriangle },
    offline: { label: 'Офлайн',  cls: 'badge-muted',  Icon: Radio },
  }
  const { label, cls, Icon } = statusConfig[node.status]

  return (
    <motion.div
      className="card"
      style={{ padding: '14px', cursor: 'pointer', marginBottom: '10px' }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(node.id)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
        <div>
          <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>
            {node.name}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {node.lat.toFixed(3)}°N  {node.lng.toFixed(3)}°E
          </p>
        </div>
        <span className={`badge ${cls}`}>
          <Icon size={10} />
          {label}
        </span>
      </div>

      {node.status !== 'offline' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          <div style={{ textAlign: 'center', background: 'var(--bg-page)', borderRadius: '8px', padding: '8px 4px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>{node.temp}°</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Темп.</div>
          </div>
          <div style={{ textAlign: 'center', background: node.status === 'warn' ? 'var(--status-warn-light)' : 'var(--bg-page)', borderRadius: '8px', padding: '8px 4px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: node.status === 'warn' ? 'var(--status-warn)' : 'var(--text-primary)' }}>{node.turbidity}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>NTU</div>
          </div>
          <div style={{ textAlign: 'center', background: 'var(--bg-page)', borderRadius: '8px', padding: '8px 4px' }}>
            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>{node.ph}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>pH</div>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default function MapScreen({ onNodeSelect }) {
  const warnCount = NODES.filter(n => n.status === 'warn').length
  const onlineCount = NODES.filter(n => n.status === 'online').length

  return (
    <div style={{ padding: '20px 16px 0' }}>
      {/* Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <Waves size={20} color="var(--accent-ocean)" />
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>Сеть AquaNode</h1>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-ok"><CheckCircle size={10} />{onlineCount} онлайн</span>
          {warnCount > 0 && <span className="badge badge-warn"><AlertTriangle size={10} />{warnCount} аномалия</span>}
          <span className="badge badge-muted">{NODES.length} буёв</span>
        </div>
      </div>

      {/* Map */}
      <div className="card-elevated" style={{ height: '280px', overflow: 'hidden', marginBottom: '20px', padding: 0 }}>
        <MapContainer
          center={[44.2, 38.5]}
          zoom={8}
          zoomControl={true}
          scrollWheelZoom={false}
          style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-lg)' }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution="©OpenStreetMap ©CARTO"
          />
          <MapFitter nodes={NODES} />
          {NODES.map(node => (
            <Marker
              key={node.id}
              position={[node.lat, node.lng]}
              icon={createNodeIcon(node.status)}
              eventHandlers={{ click: () => onNodeSelect(node.id) }}
            >
              <Popup closeButton={false}>
                <div style={{ fontFamily: 'var(--font)', padding: '4px 2px', minWidth: '140px' }}>
                  <strong style={{ fontSize: '13px', display: 'block', marginBottom: '4px' }}>{node.name}</strong>
                  {node.status !== 'offline' ? (
                    <span style={{ fontSize: '12px', color: '#666' }}>
                      🌡 {node.temp}°C &nbsp; pH {node.ph} &nbsp; {node.turbidity} NTU
                    </span>
                  ) : (
                    <span style={{ fontSize: '12px', color: '#999' }}>Нет данных</span>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Nodes list */}
      <p className="section-title">Узлы сети</p>
      {NODES.map(node => (
        <NodeCard key={node.id} node={node} onSelect={onNodeSelect} />
      ))}
    </div>
  )
}
