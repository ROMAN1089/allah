import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, ChevronRight, ChevronLeft, Package, Cpu, Thermometer, Droplets, Radio, Box, Zap, CheckCircle2 } from 'lucide-react'

const STEPS = [
  {
    index: 0,
    phase: 'Подготовка',
    title: 'Разложи компоненты',
    description: 'Прежде чем начать, убедись, что у тебя есть всё необходимое. Разложи компоненты на столе и проверь по списку.',
    icon: Package,
    iconColor: '#0066cc',
    iconBg: '#e8f2ff',
    components: [
      { name: 'Wemos D1 mini (ESP8266)', qty: '×1', color: '#e8f2ff' },
      { name: 'Датчик температуры DS18B20', qty: '×1', color: '#fef3c7' },
      { name: 'Датчик мутности (оптический)', qty: '×1', color: '#d1fae5' },
      { name: 'TDS-модуль', qty: '×1', color: '#ede9fe' },
      { name: 'Резистор 4.7 кОм', qty: '×2', color: '#fce7f3' },
      { name: 'USB-кабель', qty: '×1', color: '#f1f5f9' },
    ],
    visual: null,
    tip: 'Компоненты легко перепутать. Сверяйся с маркировкой на плате.',
  },
  {
    index: 1,
    phase: 'Электроника',
    title: 'Подключи датчик температуры',
    description: 'DS18B20 имеет три ноги. Подключи питание, землю и сигнал к плате. Резистор идёт между VCC и DATA — это подтягивающий резистор.',
    icon: Thermometer,
    iconColor: '#f59e0b',
    iconBg: '#fef3c7',
    components: [
      { name: 'DS18B20 → пин VCC (3.3V)',  qty: 'красный провод',  color: '#fee2e2' },
      { name: 'DS18B20 → пин GND',          qty: 'чёрный провод',  color: '#f1f5f9' },
      { name: 'DS18B20 → пин D4',           qty: 'жёлтый провод',  color: '#fef3c7' },
      { name: 'Резистор 4.7кОм: VCC ↔ D4', qty: '×1',             color: '#ede9fe' },
    ],
    visual: 'temp',
    tip: 'Плоская сторона DS18B20 должна смотреть на тебя, когда ты держишь его ногами вниз.',
  },
  {
    index: 2,
    phase: 'Электроника',
    title: 'Подключи датчик мутности',
    description: 'Оптический датчик мутности работает по принципу светорассеяния. Подключи к пину A0 — это аналоговый вход платы.',
    icon: Droplets,
    iconColor: '#0891b2',
    iconBg: '#e0f7fa',
    components: [
      { name: 'Сенсор → VCC',     qty: 'красный провод', color: '#fee2e2' },
      { name: 'Сенсор → GND',     qty: 'чёрный провод',  color: '#f1f5f9' },
      { name: 'Сенсор → A0',      qty: 'жёлтый провод',  color: '#fef3c7' },
    ],
    visual: 'turbidity',
    tip: 'Убедись, что прозрачная часть датчика будет погружена в воду, а не электронная.',
  },
  {
    index: 3,
    phase: 'Электроника',
    title: 'Подключи TDS-модуль',
    description: 'TDS измеряет общую минерализацию воды по электропроводности. Аналоговый сигнал идёт в пин A0 через мультиплексор, или используй второй ESP для простоты.',
    icon: Zap,
    iconColor: '#059669',
    iconBg: '#d1fae5',
    components: [
      { name: 'TDS модуль → VCC',  qty: 'красный провод',  color: '#fee2e2' },
      { name: 'TDS модуль → GND',  qty: 'чёрный провод',   color: '#f1f5f9' },
      { name: 'TDS модуль → D3',   qty: 'жёлтый провод',   color: '#fef3c7' },
    ],
    visual: 'tds',
    tip: 'Щупы TDS-сенсора должны быть погружены ровно на 2 см — не больше, иначе показания будут неточными.',
  },
  {
    index: 4,
    phase: 'Прошивка',
    title: 'Прошей плату',
    description: 'Подключи Wemos D1 mini к компьютеру через USB. Открой Arduino IDE и загрузи прошивку AquaNode. Приложение автоматически определит порт.',
    icon: Cpu,
    iconColor: '#6366f1',
    iconBg: '#ede9fe',
    components: [
      { name: 'Arduino IDE',         qty: 'установлена', color: '#e8f2ff' },
      { name: 'Библиотека DS18B20', qty: 'установлена', color: '#fef3c7' },
      { name: 'Прошивка AquaNode',  qty: 'v1.2.0',      color: '#d1fae5' },
    ],
    visual: 'firmware',
    tip: 'В Arduino IDE выбери Board: "LOLIN(WEMOS) D1 R2 & mini" и нужный COM-порт.',
  },
  {
    index: 5,
    phase: 'Запуск',
    title: 'Собери корпус и запускай!',
    description: 'Помести электронику в герметичную ПВХ-трубу или прозрачный кейс. Выведи датчики через герметичный ввод. Закрой заглушку — буй готов к воде.',
    icon: Box,
    iconColor: '#0066cc',
    iconBg: '#e8f2ff',
    components: [
      { name: 'ПВХ-труба или кейс', qty: 'герметичный',  color: '#e8f2ff' },
      { name: 'Герметик',           qty: 'нанесён',       color: '#d1fae5' },
      { name: 'Плавучесть',         qty: 'проверена',     color: '#fef3c7' },
    ],
    visual: 'deploy',
    tip: 'Проверь герметичность в ведре с водой перед реальным запуском!',
  },
]

// Visual diagram components
function TempDiagram() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px', background: 'var(--bg-page)', borderRadius: '10px', overflowX: 'auto' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 60 }}>
        <div style={{ width: 28, height: 52, background: '#0066cc', borderRadius: '6px 6px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: 'white', fontSize: 10, fontWeight: 700 }}>D1</span>
        </div>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>Wemos</span>
      </div>
      <div style={{ flex: 1, display: 'grid', gridTemplateRows: '1fr 1fr 1fr', gap: 4 }}>
        {[['VCC → 3.3V', '#fee2e2'], ['GND → GND', '#f1f5f9'], ['D4 ← DATA', '#fef3c7']].map(([label, bg]) => (
          <div key={label} style={{ background: bg, borderRadius: 6, padding: '4px 8px', fontSize: 11, fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
            {label}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 54 }}>
        <div style={{ width: 24, height: 52, background: '#f59e0b', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Thermometer size={14} color="white" />
        </div>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>DS18B20</span>
      </div>
    </div>
  )
}

function TurbidityDiagram() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px', background: 'var(--bg-page)', borderRadius: '10px' }}>
      <div style={{ flex: 1, display: 'grid', gridTemplateRows: '1fr 1fr 1fr', gap: 4 }}>
        {[['VCC', '#fee2e2'], ['GND', '#f1f5f9'], ['A0 (аналог)', '#fef3c7']].map(([label, bg]) => (
          <div key={label} style={{ background: bg, borderRadius: 6, padding: '4px 8px', fontSize: 11, fontWeight: 500, color: 'var(--text-primary)' }}>
            {label}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 64 }}>
        <div style={{ width: 48, height: 30, background: '#0891b2', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Droplets size={14} color="white" />
        </div>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>Оптический датчик</span>
        <div style={{ width: 4, height: 20, background: '#e0f7fa', border: '1px solid #0891b2', borderRadius: 2 }} />
        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>↓ вода</div>
      </div>
    </div>
  )
}

function FirmwareDiagram() {
  return (
    <div style={{ padding: '12px 16px', background: '#0f172a', borderRadius: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
        <span style={{ fontSize: 11, color: '#64748b', marginLeft: 4 }}>Arduino IDE</span>
      </div>
      {['#include <DS18B20.h>', '#include <AquaNode.h>', '', 'void setup() {', '  node.begin();', '  node.connect(WIFI_SSID);', '}'].map((line, i) => (
        <div key={i} style={{ fontFamily: 'monospace', fontSize: 12, color: line.startsWith('#') ? '#818cf8' : line.startsWith('void') ? '#34d399' : line.startsWith('  node') ? '#93c5fd' : '#e2e8f0', lineHeight: 1.7 }}>
          {line || '\u00A0'}
        </div>
      ))}
    </div>
  )
}

function DeployDiagram() {
  return (
    <div style={{ padding: '12px', background: 'var(--bg-page)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--status-ok)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>Корпус герметичный (ПВХ-труба, Ø 50мм)</span>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--status-ok)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>Датчики выведены через герметичный ввод</span>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--status-ok)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--text-primary)' }}>Плавучесть обеспечена пенопластом</span>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--accent-ocean)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--accent-ocean)', fontWeight: 600 }}>Буй готов к запуску</span>
      </div>
    </div>
  )
}

function TdsDiagram() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px', background: 'var(--bg-page)', borderRadius: '10px' }}>
      <div style={{ flex: 1, display: 'grid', gridTemplateRows: '1fr 1fr 1fr', gap: 4 }}>
        {[['VCC', '#fee2e2'], ['GND', '#f1f5f9'], ['D3 (сигнал)', '#d1fae5']].map(([label, bg]) => (
          <div key={label} style={{ background: bg, borderRadius: 6, padding: '4px 8px', fontSize: 11, fontWeight: 500, color: 'var(--text-primary)' }}>
            {label}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', minWidth: 64 }}>
        <div style={{ width: 48, height: 30, background: '#059669', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap size={14} color="white" />
        </div>
        <span style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center' }}>TDS-модуль</span>
        <div style={{ display: 'flex', gap: 6 }}>
          <div style={{ width: 3, height: 20, background: '#d1fae5', border: '1px solid #059669', borderRadius: 2 }} />
          <div style={{ width: 3, height: 20, background: '#d1fae5', border: '1px solid #059669', borderRadius: 2 }} />
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>↓ щупы в воде</div>
      </div>
    </div>
  )
}

const VISUALS = {
  temp: TempDiagram,
  turbidity: TurbidityDiagram,
  tds: TdsDiagram,
  firmware: FirmwareDiagram,
  deploy: DeployDiagram,
}

export default function TutorialScreen() {
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(1)

  const step = STEPS[currentStep]
  const isLast = currentStep === STEPS.length - 1
  const isDone = currentStep >= STEPS.length

  const goNext = () => { setDirection(1); setCurrentStep(s => s + 1) }
  const goPrev = () => { setDirection(-1); setCurrentStep(s => s - 1) }

  if (isDone) {
    return (
      <div style={{ padding: '40px 16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
          <div style={{ width: 90, height: 90, borderRadius: '50%', background: 'var(--status-ok-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <CheckCircle2 size={48} color="var(--status-ok)" />
          </div>
        </motion.div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
          Буй собран! 🎉
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '32px' }}>
          Отличная работа! Теперь твоя школа — часть глобальной сети экологического мониторинга. Переходи на карту и смотри данные в реальном времени.
        </p>
        <div className="card" style={{ padding: '16px', width: '100%', marginBottom: '16px', textAlign: 'left' }}>
          <p className="section-title" style={{ marginBottom: '12px' }}>Достижения разблокированы</p>
          {['Первая сборка', 'Инженер-эколог', 'Узел сети добавлен'].map(a => (
            <div key={a} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
              <CheckCircle size={16} color="var(--status-ok)" />
              <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{a}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-secondary btn-full" onClick={() => setCurrentStep(0)}>
          Начать заново
        </button>
      </div>
    )
  }

  const StepIcon = step.icon
  const Visual = step.visual ? VISUALS[step.visual] : null

  return (
    <div style={{ padding: '20px 16px 0' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent-ocean)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '4px' }}>
          {step.phase}
        </p>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
          Сборка буя
        </h1>
      </div>

      {/* Progress Steps */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px' }}>
        {STEPS.map((s, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 99,
              background: i <= currentStep ? 'var(--accent-ocean)' : 'var(--border)',
              transition: 'background 0.3s ease',
            }}
          />
        ))}
      </div>

      {/* Step Counter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span className="badge badge-blue">Шаг {currentStep + 1} из {STEPS.length}</span>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {STEPS.length - currentStep - 1} шаг{STEPS.length - currentStep - 1 === 1 ? '' : 'ов'} осталось
        </span>
      </div>

      {/* Main Card */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentStep}
          custom={direction}
          initial={{ opacity: 0, x: direction * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -24 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {/* Step Header */}
          <div className="card" style={{ padding: '16px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ width: 48, height: 48, borderRadius: '12px', background: step.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <StepIcon size={24} color={step.iconColor} />
              </div>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px', lineHeight: 1.3 }}>
                  {step.title}
                </h2>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {step.description}
                </p>
              </div>
            </div>
          </div>

          {/* Visual Diagram */}
          {Visual && (
            <div style={{ marginBottom: '12px' }}>
              <p className="section-title" style={{ padding: '0 2px', marginBottom: '8px' }}>Схема подключения</p>
              <Visual />
            </div>
          )}

          {/* Components Needed */}
          <p className="section-title" style={{ padding: '0 2px', marginBottom: '8px' }}>Вам понадобится</p>
          <div className="card" style={{ padding: '6px 8px', marginBottom: '12px' }}>
            {step.components.map((c, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '9px 8px',
                  borderBottom: i < step.components.length - 1 ? '1px solid var(--border)' : 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: step.iconColor, flexShrink: 0 }} />
                  <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{c.name}</span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap', marginLeft: 8 }}>{c.qty}</span>
              </div>
            ))}
          </div>

          {/* Tip */}
          <div style={{
            display: 'flex', gap: '10px', padding: '10px 12px',
            background: '#fffbeb', border: '1px solid #fde68a',
            borderRadius: 'var(--radius-md)', marginBottom: '20px'
          }}>
            <span style={{ fontSize: '16px', flexShrink: 0 }}>💡</span>
            <p style={{ fontSize: '12px', color: '#92400e', lineHeight: 1.5 }}>{step.tip}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        {currentStep > 0 && (
          <button className="btn btn-secondary" onClick={goPrev} style={{ flex: 1, gap: '6px' }}>
            <ChevronLeft size={18} /> Назад
          </button>
        )}
        <button className="btn btn-primary" onClick={goNext} style={{ flex: 2 }}>
          {isLast ? <><CheckCircle size={18} /> Завершить</> : <>Готово <ChevronRight size={18} /></>}
        </button>
      </div>
    </div>
  )
}
