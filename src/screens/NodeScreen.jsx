import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, Thermometer, Droplets, FlaskConical, Zap,
  AlertTriangle, CheckCircle, ShieldAlert, Info
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine
} from 'recharts'

// ─── Mock data ─────────────────────────────────────────────────
const ALL_NODES = {
  1: { id: 1, name: 'Школа №4, Сочи',        status: 'online', lat: '43.585°N', lng: '39.723°E',
       temp: 19.2, turbidity: 4,  tds: 380, ph: 8.1 },
  2: { id: 2, name: 'Школа №12, Геленджик',   status: 'online', lat: '44.561°N', lng: '38.077°E',
       temp: 18.5, turbidity: 7,  tds: 395, ph: 8.0 },
  3: { id: 3, name: 'Школа №3, Анапа',        status: 'warn',   lat: '44.895°N', lng: '37.316°E',
       temp: 17.8, turbidity: 38, tds: 610, ph: 7.7 },
  4: { id: 4, name: 'Школа №7, Новороссийск', status: 'online', lat: '44.723°N', lng: '37.769°E',
       temp: 18.9, turbidity: 5,  tds: 370, ph: 8.2 },
  5: { id: 5, name: 'Школа №9, Туапсе',       status: 'offline', lat: '44.105°N', lng: '39.079°E',
       temp: null, turbidity: null, tds: null, ph: null },
}

const HISTORY = {
  turbidity: [
    { t: '07:00', v: 5  }, { t: '08:00', v: 6  }, { t: '09:00', v: 8  },
    { t: '10:00', v: 12 }, { t: '11:00', v: 20 }, { t: '12:00', v: 38 },
    { t: '13:00', v: 35 }, { t: '14:00', v: 31 }, { t: '15:00', v: 28 },
  ],
  temp: [
    { t: '07:00', v: 18.0 }, { t: '08:00', v: 18.2 }, { t: '09:00', v: 18.5 },
    { t: '10:00', v: 18.8 }, { t: '11:00', v: 19.0 }, { t: '12:00', v: 19.3 },
    { t: '13:00', v: 19.2 }, { t: '14:00', v: 19.1 }, { t: '15:00', v: 18.9 },
  ],
  ph: [
    { t: '07:00', v: 8.2 }, { t: '08:00', v: 8.1 }, { t: '09:00', v: 8.0 },
    { t: '10:00', v: 7.9 }, { t: '11:00', v: 7.8 }, { t: '12:00', v: 7.7 },
    { t: '13:00', v: 7.7 }, { t: '14:00', v: 7.8 }, { t: '15:00', v: 7.9 },
  ],
  tds: [
    { t: '07:00', v: 380 }, { t: '08:00', v: 390 }, { t: '09:00', v: 420 },
    { t: '10:00', v: 470 }, { t: '11:00', v: 530 }, { t: '12:00', v: 610 },
    { t: '13:00', v: 590 }, { t: '14:00', v: 565 }, { t: '15:00', v: 540 },
  ],
}

// ─── Metric config ──────────────────────────────────────────────
const METRICS = [
  {
    key: 'temp',
    label: 'Температура',
    unit: '°C',
    icon: Thermometer,
    iconColor: '#f59e0b',
    normMin: 14, normMax: 25,
    chartColor: '#f59e0b',
    refLine: null,
    desc: 'Нормальный диапазон 14–25°C. Резкое снижение может говорить о смене течений.',
  },
  {
    key: 'turbidity',
    label: 'Мутность',
    unit: 'NTU',
    icon: Droplets,
    iconColor: '#0891b2',
    normMin: 0, normMax: 15,
    chartColor: '#dc2626',
    refLine: 15,
    desc: 'Норма до 15 NTU. Превышение сигнализирует о возможном сбросе взвесей.',
  },
  {
    key: 'ph',
    label: 'Кислотность pH',
    unit: 'pH',
    icon: FlaskConical,
    iconColor: '#8b5cf6',
    normMin: 7.9, normMax: 8.3,
    chartColor: '#8b5cf6',
    refLine: 7.9,
    desc: 'Норма 7.9–8.3. Падение ниже 7.8 — признак закисления, вредно для морских организмов.',
  },
  {
    key: 'tds',
    label: 'Минерализация',
    unit: 'мг/л',
    icon: Zap,
    iconColor: '#059669',
    normMin: 30000, normMax: 40000,
    chartColor: '#059669',
    refLine: null,
    desc: 'TDS показывает суммарное растворённых веществ. В Чёрном море ~18 000 мг/л.',
  },
]

// ─── Components ─────────────────────────────────────────────────
function MetricCard({ metric, value, isAnomaly, onClick, active }) {
  const Icon = metric.icon
  return (
    <motion.div
      className="metric-card"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      style={{
        cursor: 'pointer',
        borderColor: active ? 'var(--accent-ocean)' : (isAnomaly ? 'var(--status-warn)' : 'var(--border)'),
        background: active ? 'var(--accent-ocean-light)' : (isAnomaly ? 'var(--status-warn-light)' : 'var(--bg-card)'),
      }}
    >
      <div className="metric-label">
        <Icon size={13} color={isAnomaly ? 'var(--status-warn)' : metric.iconColor} />
        {metric.label}
        {isAnomaly && <AlertTriangle size={11} color="var(--status-warn)" />}
      </div>
      <div>
        <span className="metric-value" style={{ color: isAnomaly ? 'var(--status-warn)' : 'var(--text-primary)' }}>
          {value ?? '—'}
        </span>
        <span className="metric-unit">{metric.unit}</span>
      </div>
      <div className="metric-bar">
        <div
          className="metric-bar-fill"
          style={{
            width: value != null ? `${Math.min(100, ((value - metric.normMin) / (metric.normMax - metric.normMin)) * 100)}%` : '0%',
            background: isAnomaly ? 'var(--status-warn)' : metric.chartColor,
          }}
        />
      </div>
    </motion.div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card" style={{ padding: '8px 12px', fontSize: '13px', minWidth: 90 }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 2, fontSize: 11 }}>{label}</p>
      <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{payload[0].value}</p>
    </div>
  )
}

export default function NodeScreen({ nodeId, onBack }) {
  const node = ALL_NODES[nodeId] ?? ALL_NODES[3]
  const [activeMetric, setActiveMetric] = useState('turbidity')
  const [reported, setReported] = useState(false)

  const metric  = METRICS.find(m => m.key === activeMetric)
  const history = HISTORY[activeMetric]

  const anomalies = METRICS.filter(m => {
    const v = node[m.key]
    return v != null && (v > m.normMax || v < m.normMin)
  })
  const hasAnomaly = anomalies.length > 0

  const handleReport = () => {
    setReported(true)
    setTimeout(() => setReported(false), 4000)
  }

  return (
    <div style={{ padding: '20px 16px 0' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ padding: '8px', borderRadius: '10px', flexShrink: 0 }}
        >
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {node.name}
          </h1>
          <div style={{ display: 'flex', gap: '6px', marginTop: '4px', alignItems: 'center' }}>
            <span className={`badge ${node.status === 'online' ? 'badge-ok' : node.status === 'warn' ? 'badge-warn' : 'badge-muted'}`}>
              {node.status === 'online' ? <><CheckCircle size={10} />Онлайн</> : node.status === 'warn' ? <><AlertTriangle size={10} />Аномалия</> : 'Офлайн'}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Обновлено 2 мин. назад</span>
          </div>
        </div>
      </div>

      {/* Anomaly Alert */}
      <AnimatePresence>
        {hasAnomaly && !reported && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            style={{
              background: 'var(--status-warn-light)',
              border: '1px solid var(--status-warn)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 14px',
              display: 'flex',
              gap: '10px',
              alignItems: 'flex-start',
            }}
          >
            <AlertTriangle size={18} color="var(--status-warn)" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--status-warn)', marginBottom: 2 }}>
                Обнаружена аномалия
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {anomalies.map(m => m.label).join(', ')} выходят за пределы нормы. Возможен промышленный сброс.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
        {METRICS.map(m => {
          const v = node[m.key]
          const isAnom = v != null && (v > m.normMax || v < m.normMin)
          return (
            <MetricCard
              key={m.key}
              metric={m}
              value={v}
              isAnomaly={isAnom}
              active={activeMetric === m.key}
              onClick={() => setActiveMetric(m.key)}
            />
          )
        })}
      </div>

      {/* Chart */}
      <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {metric.label}
          </p>
          <span className="badge badge-muted">24ч</span>
        </div>

        {/* Description */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', padding: '8px 10px', background: 'var(--bg-page)', borderRadius: '8px' }}>
          <Info size={13} color="var(--accent-ocean)" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {metric.desc}
          </p>
        </div>

        <ResponsiveContainer width="100%" height={160}>
          <AreaChart data={history} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={metric.chartColor} stopOpacity={0.25} />
                <stop offset="100%" stopColor={metric.chartColor} stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            {metric.refLine && (
              <ReferenceLine
                y={metric.refLine}
                stroke="var(--status-warn)"
                strokeDasharray="4 4"
                label={{ value: 'Норма', position: 'insideTopRight', fontSize: 10, fill: 'var(--status-warn)' }}
              />
            )}
            <XAxis dataKey="t" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} interval={2} />
            <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="v"
              stroke={metric.chartColor}
              strokeWidth={2}
              fill="url(#chartGrad)"
              dot={{ r: 3, fill: metric.chartColor, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: metric.chartColor, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Report Button */}
      <button
        className={`btn btn-full ${reported ? 'btn-primary' : 'btn-danger'}`}
        onClick={handleReport}
        disabled={reported}
        style={{ marginBottom: '16px', opacity: reported ? 0.75 : 1 }}
      >
        {reported
          ? <><CheckCircle size={18} /> Репорт отправлен в базу</>
          : <><ShieldAlert size={18} /> Сообщить об аномалии</>
        }
      </button>
    </div>
  )
}
