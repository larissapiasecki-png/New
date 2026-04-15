import React, { useMemo, useState } from 'react'

const LETTER_MAP = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
}

const MASTER = new Set([11, 22, 33])
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U'])

function normalizeText(value) {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
}

function reduceNumber(num) {
  let current = num
  while (current > 9 && !MASTER.has(current)) {
    current = String(current)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0)
  }
  return current
}

function lettersFromName(name) {
  return normalizeText(name)
    .replace(/[^A-Z]/g, '')
    .split('')
    .map((char) => ({ char, value: LETTER_MAP[char] || 0 }))
    .filter((item) => item.value > 0)
}

function calcExpression(name) {
  return reduceNumber(lettersFromName(name).reduce((sum, item) => sum + item.value, 0))
}

function calcSoul(name) {
  return reduceNumber(
    lettersFromName(name)
      .filter((item) => VOWELS.has(item.char))
      .reduce((sum, item) => sum + item.value, 0)
  )
}

function calcPersonality(name) {
  return reduceNumber(
    lettersFromName(name)
      .filter((item) => !VOWELS.has(item.char))
      .reduce((sum, item) => sum + item.value, 0)
  )
}

function calcDestiny(date) {
  const digits = (date || '').replace(/\D/g, '').split('').map(Number)
  if (!digits.length) return null
  return reduceNumber(digits.reduce((sum, n) => sum + n, 0))
}

function calcPersonalYear(date, currentYear = new Date().getFullYear()) {
  if (!date) return null
  const [year, month, day] = date.split('-')
  if (!year || !month || !day) return null
  const dayNum = reduceNumber(Number(day))
  const monthNum = reduceNumber(Number(month))
  const yearNum = reduceNumber(String(currentYear).split('').reduce((sum, d) => sum + Number(d), 0))
  return reduceNumber(dayNum + monthNum + yearNum)
}

function buildProfile(name, birthDate) {
  if (!name || !birthDate) return null
  const destiny = calcDestiny(birthDate)
  const expression = calcExpression(name)
  const soul = calcSoul(name)
  const personality = calcPersonality(name)
  const personalYear = calcPersonalYear(birthDate)
  return { name, birthDate, destiny, expression, soul, personality, personalYear }
}

function compatibilityScore(a, b) {
  if (!a || !b) return { score: '--', text: 'Preencha os dois perfis.' }
  if (a === b) return { score: 82, text: 'Compatibilidade intensa. Há sintonia, mas pode haver disputa de espaço.' }
  const best = ['1-2', '1-6', '1-9', '2-6', '2-9', '3-5', '6-9']
  const hard = ['1-4', '1-7', '4-5', '5-9', '8-11']
  const key = [a, b].sort((x, y) => x - y).join('-')
  if (best.includes(key)) return { score: 90, text: 'Compatibilidade favorável. A combinação tende a fluir melhor.' }
  if (hard.includes(key)) return { score: 63, text: 'Compatibilidade desafiadora. Precisa de maturidade e diálogo.' }
  return { score: 75, text: 'Compatibilidade moderada. Pode funcionar bem com clareza e constância.' }
}

const meanings = {
  1: 'Liderança, independência e iniciativa.',
  2: 'Parceria, diplomacia e sensibilidade.',
  3: 'Criatividade, comunicação e expressão.',
  4: 'Estrutura, disciplina e estabilidade.',
  5: 'Liberdade, movimento e mudança.',
  6: 'Afeto, responsabilidade e vínculo.',
  7: 'Reflexão, estudo e espiritualidade.',
  8: 'Poder material, ambição e gestão.',
  9: 'Empatia, encerramentos e visão humanitária.',
  11: 'Intuição elevada e inspiração.',
  22: 'Construção em grande escala.',
  33: 'Cuidado, amor e serviço.'
}

function ResultCard({ title, value, description }) {
  return (
    <div className="card stat-card">
      <div className="muted">{title}</div>
      <div className="big-number">{value ?? '--'}</div>
      <div className="small-text">{description || 'Sem resultado ainda.'}</div>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('mapa')
  const [name, setName] = useState('Larissa Piasecki')
  const [birthDate, setBirthDate] = useState('1982-09-17')
  const [partnerName, setPartnerName] = useState('Rodolfo Augusto Alves Pedrão')
  const [partnerBirthDate, setPartnerBirthDate] = useState('1974-10-15')
  const [email, setEmail] = useState('')
  const [orders, setOrders] = useState([])
  const [selectedPlan, setSelectedPlan] = useState('premium')

  const profile = useMemo(() => buildProfile(name, birthDate), [name, birthDate])
  const partner = useMemo(() => buildProfile(partnerName, partnerBirthDate), [partnerName, partnerBirthDate])
  const compatibility = useMemo(() => compatibilityScore(profile?.destiny, partner?.destiny), [profile, partner])

  const plans = {
    starter: { name: 'Prévia Plus', price: 'R$ 19' },
    premium: { name: 'Relatório Premium', price: 'R$ 47' },
    vip: { name: 'Leitura VIP', price: 'R$ 127' },
  }

  function simulatePurchase() {
    const plan = plans[selectedPlan]
    const order = {
      id: Date.now(),
      name,
      email: email || 'sem-email',
      plan: plan.name,
      price: plan.price,
      date: new Date().toLocaleString('pt-BR'),
    }
    setOrders((prev) => [order, ...prev])
    window.alert(`Compra simulada com sucesso: ${plan.name} - ${plan.price}`)
  }

  function simulatePdf() {
    window.alert(`PDF simulado para ${name}.\nNa versão final, aqui você gera e envia o relatório.`)
  }

  return (
    <div className="app-shell">
      <div className="container">
        <header className="hero card">
          <div>
            <div className="pill">Numerologia Cabalística</div>
            <h1>App compatível para publicar no Vercel</h1>
            <p>Mapa numerológico, compatibilidade, planos de venda e painel simples.</p>
          </div>
        </header>

        <div className="tabs">
          <button className={tab === 'mapa' ? 'active' : ''} onClick={() => setTab('mapa')}>Mapa</button>
          <button className={tab === 'compatibilidade' ? 'active' : ''} onClick={() => setTab('compatibilidade')}>Compatibilidade</button>
          <button className={tab === 'vendas' ? 'active' : ''} onClick={() => setTab('vendas')}>Vendas</button>
          <button className={tab === 'admin' ? 'active' : ''} onClick={() => setTab('admin')}>Admin</button>
        </div>

        {tab === 'mapa' && (
          <section className="grid two-col">
            <div className="card">
              <h2>Gerar mapa</h2>
              <label>Nome completo</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Digite o nome" />
              <label>Data de nascimento</label>
              <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </div>

            <div className="grid cards-grid">
              <ResultCard title="Destino" value={profile?.destiny} description={meanings[profile?.destiny]} />
              <ResultCard title="Expressão" value={profile?.expression} description={meanings[profile?.expression]} />
              <ResultCard title="Alma" value={profile?.soul} description={meanings[profile?.soul]} />
              <ResultCard title="Personalidade" value={profile?.personality} description={meanings[profile?.personality]} />
              <ResultCard title="Ano pessoal" value={profile?.personalYear} description={meanings[profile?.personalYear]} />
            </div>
          </section>
        )}

        {tab === 'compatibilidade' && (
          <section className="grid two-col">
            <div className="card">
              <h2>Pessoa 1</h2>
              <label>Nome</label>
              <input value={name} onChange={(e) => setName(e.target.value)} />
              <label>Nascimento</label>
              <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />

              <h2 style={{ marginTop: 20 }}>Pessoa 2</h2>
              <label>Nome</label>
              <input value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
              <label>Nascimento</label>
              <input type="date" value={partnerBirthDate} onChange={(e) => setPartnerBirthDate(e.target.value)} />
            </div>

            <div className="card">
              <h2>Resultado</h2>
              <p><strong>{profile?.name}</strong>: destino {profile?.destiny ?? '--'}</p>
              <p><strong>{partner?.name}</strong>: destino {partner?.destiny ?? '--'}</p>
              <div className="compat-box">
                <div className="muted">Compatibilidade</div>
                <div className="big-number">{compatibility.score}</div>
                <p>{compatibility.text}</p>
              </div>
            </div>
          </section>
        )}

        {tab === 'vendas' && (
          <section className="grid two-col">
            <div className="card">
              <h2>Oferta</h2>
              <label>E-mail do cliente</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@email.com" />
              <label>Plano</label>
              <select value={selectedPlan} onChange={(e) => setSelectedPlan(e.target.value)}>
                <option value="starter">Prévia Plus - R$ 19</option>
                <option value="premium">Relatório Premium - R$ 47</option>
                <option value="vip">Leitura VIP - R$ 127</option>
              </select>
              <div className="button-row">
                <button onClick={simulatePurchase}>Simular compra</button>
                <button className="secondary" onClick={simulatePdf}>Simular PDF</button>
              </div>
            </div>

            <div className="card">
              <h2>Estratégia rápida</h2>
              <ul>
                <li>Prévia grátis para capturar lead.</li>
                <li>Oferta premium logo após o resultado.</li>
                <li>Upsell de compatibilidade e leitura VIP.</li>
                <li>Entrega por PDF ou WhatsApp.</li>
              </ul>
            </div>
          </section>
        )}

        {tab === 'admin' && (
          <section className="card">
            <h2>Painel simples</h2>
            {orders.length === 0 ? (
              <p>Nenhum pedido registrado ainda.</p>
            ) : (
              <div className="orders-list">
                {orders.map((order) => (
                  <div className="order-item" key={order.id}>
                    <strong>{order.name}</strong>
                    <span>{order.email}</span>
                    <span>{order.plan}</span>
                    <span>{order.price}</span>
                    <span>{order.date}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
