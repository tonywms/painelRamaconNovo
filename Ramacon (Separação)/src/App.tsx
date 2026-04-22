"use client"

import { Box, Flex, Text, Image } from "@chakra-ui/react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Cell, Tooltip } from "recharts"
import { useState, useEffect, useMemo, useRef } from "react"
import "./App.css"
import logoWms from '../src/assets/expertosbranco.png'

interface ChartData {
  Usuario: string
  QtdSku: number
  QtdItens?: number
  QtdPedidos?: number
}

interface Metas {
  QtdSku: number
  QtdItens: number
  QtdPedidos: number
}

const METAS_DEFAULT: Metas = {
  QtdSku: 200,
  QtdItens: 13000,
  QtdPedidos: 2080,
}

const LABEL_MAP: Record<string, string> = {
  QtdSku: "SKUs",
  QtdItens: "Itens",
  QtdPedidos: "Pedidos",
}

const COLOR_MAP: Record<string, string> = {
  QtdSku: "#3B82F6",
  QtdItens: "#8B5CF6",
  QtdPedidos: "#F59E0B",
}

const RANK_COLORS = ["#22C55E", "#3B82F6", "#6366F1", "#93C5FD"]
const rankEmoji = ["🥇", "🥈", "🥉"]
const formatNumber = (v: number) => v?.toLocaleString('pt-BR') || '0'

// ─── Modal de configuração de metas ─────────────────────────────────────────
function MetasModal({
  metas,
  onSave,
  onClose,
}: {
  metas: Metas
  onSave: (m: Metas) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({ ...metas })

  const handleChange = (key: keyof Metas, val: string) => {
    const num = parseInt(val.replace(/\D/g, ''), 10)
    setForm(prev => ({ ...prev, [key]: isNaN(num) ? 0 : num }))
  }

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={1000}
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="rgba(0,0,0,0.75)"
      onClick={onClose}
    >
      <Box
        bg="#0A0F23"
        border="1.5px solid #1E3A8A"
        borderRadius="16px"
        p={6}
        w="360px"
        onClick={(e: any) => e.stopPropagation()}
        boxShadow="0 20px 60px rgba(0,0,0,0.8)"
      >
        <Flex justify="space-between" align="center" mb={5}>
          <Text fontSize="16px" fontWeight="900" color="white" letterSpacing="1px">
            ⚙️ Configurar Metas
          </Text>
          <Box
            as="button"
            color="rgba(255,255,255,0.4)"
            fontSize="20px"
            cursor="pointer"
            onClick={onClose}
            bg="transparent"
            border="none"
            lineHeight={1}
            _hover={{ color: "white" }}
          >
            ✕
          </Box>
        </Flex>

        {(["QtdSku", "QtdItens", "QtdPedidos"] as (keyof Metas)[]).map(key => (
          <Box key={key} mb={4}>
            <Text fontSize="11px" color="rgba(255,255,255,0.45)" letterSpacing="1px" textTransform="uppercase" mb={1}>
              Meta {LABEL_MAP[key]}
            </Text>
            <Box position="relative">
              <Box
                position="absolute"
                left={3}
                top="50%"
                style={{ transform: "translateY(-50%)" }}
                w="8px" h="8px" borderRadius="50%"
                bg={COLOR_MAP[key]}
              />
              <input
                type="text"
                value={form[key].toLocaleString('pt-BR')}
                onChange={e => handleChange(key, e.target.value)}
                style={{
                  width: "100%",
                  background: "rgba(30,58,138,0.25)",
                  border: `1.5px solid ${COLOR_MAP[key]}55`,
                  borderRadius: "8px",
                  color: "white",
                  fontSize: "18px",
                  fontWeight: "700",
                  padding: "10px 12px 10px 28px",
                  outline: "none",
                  boxSizing: "border-box",
                  fontFamily: "monospace",
                }}
                onFocus={e => (e.target.style.borderColor = COLOR_MAP[key])}
                onBlur={e => (e.target.style.borderColor = `${COLOR_MAP[key]}55`)}
              />
            </Box>
          </Box>
        ))}

        <Flex gap={3} mt={6}>
          <Box
            as="button"
            flex={1}
            py={3}
            borderRadius="8px"
            bg="rgba(255,255,255,0.06)"
            border="1px solid rgba(255,255,255,0.12)"
            color="rgba(255,255,255,0.5)"
            fontSize="13px"
            fontWeight="700"
            cursor="pointer"
            onClick={onClose}
          >
            Cancelar
          </Box>
          <Box
            as="button"
            flex={2}
            py={3}
            borderRadius="8px"
            bg="#1E3A8A"
            border="1.5px solid #3B82F6"
            color="white"
            fontSize="13px"
            fontWeight="800"
            cursor="pointer"
            onClick={() => { onSave(form); onClose() }}
            style={{ letterSpacing: "1px" }}
          >
            ✅ SALVAR METAS
          </Box>
        </Flex>
      </Box>
    </Box>
  )
}

// ─── Tooltip ─────────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, chartKey, metas }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload as ChartData
  const meta = metas[chartKey]
  const valor = (d[chartKey as keyof ChartData] as number) || 0
  const pct = Math.min(Math.round((valor / meta) * 100), 100)
  const cor = pct >= 100 ? "#22C55E" : pct >= 70 ? "#F59E0B" : "#EF4444"
  return (
    <Box
      bg="rgba(6,10,25,0.97)"
      border="1px solid #1E3A8A"
      borderRadius="10px"
      p={3}
      minW="190px"
      boxShadow="0 4px 24px rgba(0,0,0,0.6)"
    >
      <Text fontSize="13px" fontWeight="800" color="white" mb={1}>{d.Usuario}</Text>
      <Text fontSize="12px" color="#60A5FA" mb={1}>
        {LABEL_MAP[chartKey]}: <b style={{ color: "white" }}>{formatNumber(valor)}</b>
      </Text>
      <Text fontSize="12px" color="#60A5FA" mb={2}>
        Meta: <b style={{ color: "white" }}>{formatNumber(meta)}</b>
      </Text>
      <Box bg="#1E3A8A" borderRadius="4px" h="6px" w="100%" overflow="hidden">
        <Box bg={cor} h="100%" w={`${pct}%`} style={{ transition: "width 0.4s" }} />
      </Box>
      <Text fontSize="10px" color={cor} mt={1}>{pct}% da meta atingida</Text>
    </Box>
  )
}

// ─── Label barra (valor + barra de meta) ─── CORRIGIDO ─────────────────────
function MetaLabel({ x, y, width, height, value, index, chartKey, metas }: any) {
  if (value == null) return null
  const meta = metas[chartKey]
  const pct = Math.min((value / meta) * 100, 100)
  const cor = index === 0 ? "#22C55E" : pct >= 100 ? "#22C55E" : pct >= 70 ? "#F59E0B" : "#EF4444"
  const barW = 80
  const barH = 6
  // Ajustado: valor mais à esquerda, barra mais à direita
  const numX = x + width + 8
  const barX = numX + 70
  const barY = y + height / 2 - barH / 2

  return (
    <g>
      <text x={numX} y={y + height / 2 + 4}
        fill={index === 0 ? "#22C55E" : "#E2E8F0"}
        fontSize={index === 0 ? "14" : "12"}
        fontWeight="800" textAnchor="start"
        style={{ fontFamily: 'Arial Black, sans-serif' }}
      >
        {formatNumber(value)}
      </text>
      <rect x={barX} y={barY} width={barW} height={barH} rx={3} fill="#1E3A8A" />
      <rect x={barX} y={barY} width={(barW * pct) / 100} height={barH} rx={3} fill={cor} />
      <text x={barX + barW + 6} y={barY + barH - 1}
        fill={cor} fontSize="10" fontWeight="700" textAnchor="start"
      >
        {Math.round(pct)}%
      </text>
    </g>
  )
}

// ─── YAxis Tick customizado — CORRIGIDO (sem sobreposição) ─────────────────
function CustomYTick({ x, y, payload, index }: any) {
  const nome = payload?.value ?? ""
  const isTop3 = index < 3
  const isTop1 = index === 0
  const rankText = index < 3 ? rankEmoji[index] : `${index + 1}º`
  
  // Posições corrigidas para não sobrepor
  const rankX = -x + 8
  const nomeX = -x + (index < 3 ? 38 : 44)

  return (
    <g transform={`translate(${x},${y})`}>
      {/* Rank/Emoji */}
      <text
        x={rankX}
        y={4}
        fill={isTop3 ? RANK_COLORS[index] : "rgba(255,255,255,0.4)"}
        fontSize={isTop3 ? "14" : "11"}
        fontWeight="700"
        dominantBaseline="middle"
      >
        {rankText}
      </text>
      {/* Nome do usuário - agora bem posicionado */}
      <text
        x={nomeX}
        y={4}
        fill={isTop1 ? "#22C55E" : "rgba(255,255,255,0.85)"}
        fontSize={isTop1 ? "13" : "11"}
        fontWeight={isTop1 ? "800" : "600"}
        dominantBaseline="middle"
      >
        {nome}
      </text>
    </g>
  )
}

function App() {
  const [data, setData] = useState<ChartData[]>([])
  const [chartKey, setChartKey] = useState<"QtdSku" | "QtdItens" | "QtdPedidos">("QtdSku")
  const [currentTime, setCurrentTime] = useState(new Date())
  const [hideCursor, setHideCursor] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [isLive, setIsLive] = useState(true)
  const [metas, setMetas] = useState<Metas>(METAS_DEFAULT)
  const [showMetasModal, setShowMetasModal] = useState(false)
  const prevOrder = useRef<string[]>([])

  // ─── Relógio ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // ─── Fullscreen ─────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {})
  }, [])

  // ─── Cursor auto-hide ────────────────────────────────────────────────────────
  useEffect(() => {
    let timeout: any
    const handleMove = () => {
      setHideCursor(false)
      clearTimeout(timeout)
      timeout = setTimeout(() => setHideCursor(true), 3000)
    }
    window.addEventListener("mousemove", handleMove)
    handleMove()
    return () => window.removeEventListener("mousemove", handleMove)
  }, [])

  // ─── Fetch dados ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchData = () => {
      setIsLive(false)
      fetch("http://192.168.50.16:3002/acompanhamento/separacao")
        .then(r => r.json())
        .then((raw: ChartData[]) => {
          setData(
            raw.filter(i =>
              i.Usuario?.trim() &&
              !["EXCLUIDO", "EXCLUÍDO"].includes(i.Usuario.toUpperCase())
            )
          )
          setLastUpdate(new Date())
          setIsLive(true)
        })
        .catch(err => {
          console.error("Erro:", err)
          setIsLive(false)
        })
    }
    fetchData()
    const iv = setInterval(fetchData, 60000)
    return () => clearInterval(iv)
  }, [])

  // ─── Auto-rotação de métrica ─────────────────────────────────────────────────
  useEffect(() => {
    const iv = setInterval(() =>
      setChartKey(prev =>
        prev === "QtdSku" ? "QtdItens" : prev === "QtdItens" ? "QtdPedidos" : "QtdSku"
      ), 15000)
    return () => clearInterval(iv)
  }, [])

  const sortedData = useMemo(() =>
    [...data].sort((a, b) => (b[chartKey] || 0) - (a[chartKey] || 0)),
    [data, chartKey]
  )

  const chartKeyDynamic = useMemo(() => {
    const cur = sortedData.map(i => i.Usuario)
    const changed = JSON.stringify(cur) !== JSON.stringify(prevOrder.current)
    prevOrder.current = cur
    return changed ? cur.join("-") : "static"
  }, [sortedData])

  const totalSku = sortedData.reduce((acc, c) => acc + (c.QtdSku || 0), 0)
  const totalItens = sortedData.reduce((acc, c) => acc + (c.QtdItens || 0), 0)
  const totalPedidos = sortedData.reduce((acc, c) => acc + (c.QtdPedidos || 0), 0)

  const totais: Record<string, number> = {
    QtdSku: totalSku,
    QtdItens: totalItens,
    QtdPedidos: totalPedidos,
  }

  const metaGeral = metas[chartKey]
  const pctGeral = Math.min(Math.round((totais[chartKey] / metaGeral) * 100), 100)
  const corGeral = pctGeral >= 100 ? "#22C55E" : pctGeral >= 70 ? "#F59E0B" : "#EF4444"

  // Largura ajustada para acomodar melhor os nomes
  const YAXIS_WIDTH = 240

  return (
    <Box
      h="100vh"
      display="flex"
      flexDirection="column"
      overflow="hidden"
      bg="#04070F"
      cursor={hideCursor ? "none" : "default"}
      style={{ fontFamily: "'Inter','Segoe UI',sans-serif" }}
    >
      {/* ── MODAL METAS ── */}
      {showMetasModal && (
        <MetasModal
          metas={metas}
          onSave={setMetas}
          onClose={() => setShowMetasModal(false)}
        />
      )}

      {/* ── HEADER ── */}
      <Flex
        bg="rgba(4,7,15,0.97)"
        color="white"
        h="68px"
        alignItems="center"
        px={6}
        justifyContent="space-between"
        borderBottom="1.5px solid rgba(30,58,138,0.7)"
        flexShrink={0}
      >
        {/* Logo */}
        <Flex alignItems="center" gap={3} minW="260px">
          <Image src={logoWms} alt="Logo" h="42px" filter="brightness(0) invert(1)" />
          <Box>
            <Text fontSize="10px" color="rgba(255,255,255,0.4)" letterSpacing="2px" textTransform="uppercase">
              WMS Expert
            </Text>
            <Text fontSize="13px" fontWeight="700" color="white">Sistema de Gestão</Text>
          </Box>
        </Flex>

        {/* Título central */}
        <Box textAlign="center">
          <Text fontSize="18px" fontWeight="900" letterSpacing="5px" textTransform="uppercase" color="white">
            Painel de Separação
          </Text>
          <Flex align="center" justify="center" gap={2}>
            <Box
              w="7px" h="7px" borderRadius="50%"
              bg={isLive ? "#22C55E" : "#EF4444"}
              style={{ animation: isLive ? "livePulse 1.4s infinite" : "none" }}
            />
            <Text fontSize="10px" color={isLive ? "#22C55E" : "#EF4444"} letterSpacing="1px" textTransform="uppercase">
              {isLive ? "Ao vivo" : "Sem sinal"}
            </Text>
            {lastUpdate && (
              <Text fontSize="10px" color="rgba(255,255,255,0.3)" ml={2}>
                · atualizado {lastUpdate.toLocaleTimeString('pt-BR')}
              </Text>
            )}
          </Flex>
        </Box>

        {/* Direita: botão metas + seletor */}
        <Flex alignItems="center" gap={3} minW="260px" justify="flex-end">
          {/* Botão configurar metas */}
          <Box
            as="button"
            onClick={() => setShowMetasModal(true)}
            bg="rgba(30,58,138,0.35)"
            border="1.5px solid rgba(96,165,250,0.5)"
            borderRadius="8px"
            color="rgba(255,255,255,0.8)"
            fontSize="12px"
            fontWeight="700"
            px={3}
            py="7px"
            cursor="pointer"
            style={{
              letterSpacing: "0.5px",
              transition: "all 0.2s",
              whiteSpace: "nowrap",
            }}
            _hover={{ bg: "rgba(30,58,138,0.7)", borderColor: "#60A5FA", color: "white" }}
          >
            ⚙️ Metas
          </Box>

          <Box w="10px" h="10px" borderRadius="50%" bg={COLOR_MAP[chartKey]} style={{ transition: "background 0.5s" }} />

          <select
            value={chartKey}
            onChange={e => setChartKey(e.target.value as any)}
            style={{
              background: "rgba(30,58,138,0.5)",
              padding: "7px 12px",
              fontSize: "12px",
              fontWeight: "700",
              border: `1.5px solid ${COLOR_MAP[chartKey]}`,
              borderRadius: "8px",
              color: "white",
              cursor: "pointer",
              outline: "none",
              transition: "border-color 0.5s",
            }}
          >
            <option value="QtdSku">SKUs Separados</option>
            <option value="QtdItens">Itens Separados</option>
            <option value="QtdPedidos">Pedidos Atendidos</option>
          </select>
        </Flex>
      </Flex>

      {/* ── CORPO ── */}
      <Box flex={1} p="12px" minH={0} overflow="hidden" display="flex" gap="12px">
        {/* Gráfico principal */}
        <Box
          flex={1}
          bg="rgba(8,15,35,0.98)"
          borderRadius="14px"
          border="1px solid rgba(30,58,138,0.4)"
          p={4}
          position="relative"
          overflow="hidden"
        >
          {/* Glow fundo */}
          <Box
            position="absolute" top="-60px" left="-60px"
            w="300px" h="300px" borderRadius="50%"
            bg={COLOR_MAP[chartKey]} opacity={0.04}
            style={{ filter: "blur(60px)", pointerEvents: "none" }}
          />

          {/* TOP 1 badge */}
          {sortedData[0] && (
            <Flex
              position="absolute" 
              bottom="14px"        // ← MUDE de top para bottom
              right="18px" 
              zIndex={20}
              align="center" 
              gap={2}
              bg="rgba(34,197,94,0.12)"
              border="1px solid rgba(34,197,94,0.4)"
              borderRadius="8px" 
              px={3} 
              py={1}
              style={{ animation: "pulse 2s infinite" }}
              pointerEvents="none"
            >
              <Text fontSize="13px">🥇</Text>
              <Box>
                <Text fontSize="9px" color="#22C55E" letterSpacing="1px" fontWeight="700">LÍDER</Text>
                <Text fontSize="11px" color="white" fontWeight="800">{sortedData[0].Usuario}</Text>
              </Box>
            </Flex>
          )}

          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              key={chartKeyDynamic}
              layout="vertical"
              data={sortedData}
              margin={{ top: 8, right: 210, left: 6, bottom: 8 }}
              barCategoryGap={6}
            >
              <CartesianGrid stroke="rgba(30,58,138,0.15)" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="Usuario"
                type="category"
                width={YAXIS_WIDTH}
                interval={0}
                tick={(props: any) => <CustomYTick {...props} />}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomTooltip chartKey={chartKey} metas={metas} />}
                cursor={{ fill: "rgba(255,255,255,0.03)" }}
              />
              <Bar
                dataKey={chartKey}
                radius={[0, 6, 6, 0]}
                maxBarSize={42}
                isAnimationActive
                animationDuration={700}
                animationEasing="ease-out"
                label={(props: any) => <MetaLabel {...props} chartKey={chartKey} metas={metas} />}
              >
                {sortedData.map((_e, i) => (
                  <Cell
                    key={`cell-${i}`}
                    fill={
                      i === 0 ? "#22C55E" :
                      i === 1 ? "#3B82F6" :
                      i === 2 ? "#6366F1" :
                      "#1E3A8A"
                    }
                    opacity={i < 3 ? 1 : Math.max(0.5, 0.75 - i * 0.015)}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>

        {/* Painel lateral KPIs */}
        <Flex direction="column" gap="10px" w="220px" flexShrink={0}>
          {/* Meta geral */}
          <Box
            bg="rgba(8,15,35,0.98)"
            border={`1px solid ${corGeral}55`}
            borderRadius="12px"
            p={4}
          >
            <Text fontSize="10px" color="rgba(255,255,255,0.4)" letterSpacing="1px" textTransform="uppercase" mb={1}>
              Meta Geral
            </Text>
            <Text fontSize="11px" color="rgba(255,255,255,0.45)" mb={2}>
              {LABEL_MAP[chartKey]} · equipe
            </Text>
            <Text fontSize="28px" fontWeight="900" color={corGeral} lineHeight={1}>
              {pctGeral}%
            </Text>
            <Box bg="rgba(255,255,255,0.07)" borderRadius="4px" h="6px" mt={2} mb={1} overflow="hidden">
              <Box
                bg={corGeral} h="100%" w={`${pctGeral}%`}
                style={{ transition: "width 0.6s ease" }}
              />
            </Box>
            <Text fontSize="10px" color="rgba(255,255,255,0.3)">
              {formatNumber(totais[chartKey])} / {formatNumber(metaGeral)}
            </Text>
          </Box>

          {/* KPIs clicáveis */}
          {([
            { label: "Total SKUs", value: totalSku, key: "QtdSku" as const },
            { label: "Total Itens", value: totalItens, key: "QtdItens" as const },
            { label: "Total Pedidos", value: totalPedidos, key: "QtdPedidos" as const },
          ]).map(({ label, value, key }) => {
            const active = key === chartKey
            const pctCard = Math.min(Math.round((value / metas[key]) * 100), 100)
            const corCard = pctCard >= 100 ? "#22C55E" : pctCard >= 70 ? "#F59E0B" : "#EF4444"
            return (
              <Box
                key={key}
                bg={active
                  ? `rgba(${key === "QtdSku" ? "59,130,246" : key === "QtdItens" ? "139,92,246" : "245,158,11"},0.12)`
                  : "rgba(8,15,35,0.98)"}
                border={`1px solid ${active ? COLOR_MAP[key] + "88" : "rgba(30,58,138,0.3)"}`}
                borderRadius="12px"
                p={3}
                cursor="pointer"
                style={{ transition: "all 0.3s" }}
                onClick={() => setChartKey(key)}
              >
                <Text fontSize="10px" color="rgba(255,255,255,0.4)" letterSpacing="1px" textTransform="uppercase" mb={1}>
                  {label}
                </Text>
                <Text fontSize="20px" fontWeight="900" color={active ? COLOR_MAP[key] : "rgba(255,255,255,0.7)"}>
                  {formatNumber(value)}
                </Text>
                {/* Mini barra de meta no cartão */}
                <Box bg="rgba(255,255,255,0.07)" borderRadius="3px" h="4px" mt={1} mb={1} overflow="hidden">
                  <Box bg={corCard} h="100%" w={`${pctCard}%`} style={{ transition: "width 0.6s" }} />
                </Box>
                <Text fontSize="9px" color={corCard}>
                  {pctCard}% · meta {formatNumber(metas[key])}
                </Text>
                {active && (
                  <Flex align="center" gap={1} mt={1}>
                    <Box w="6px" h="6px" borderRadius="50%" bg={COLOR_MAP[key]} style={{ animation: "livePulse 1s infinite" }} />
                    <Text fontSize="9px" color={COLOR_MAP[key]} letterSpacing="1px">EM EXIBIÇÃO</Text>
                  </Flex>
                )}
              </Box>
            )
          })}

          {/* Pódio */}
          <Box
            bg="rgba(8,15,35,0.98)"
            border="1px solid rgba(30,58,138,0.3)"
            borderRadius="12px"
            p={3}
            flex={1}
            overflow="hidden"
          >
            <Text fontSize="10px" color="rgba(255,255,255,0.4)" letterSpacing="1px" textTransform="uppercase" mb={3}>
              Pódio
            </Text>
            {sortedData.slice(0, 3).map((u, i) => {
              const val = (u[chartKey] || 0) as number
              const max = Math.max((sortedData[0]?.[chartKey] || 1) as number, 1)
              return (
                <Flex key={u.Usuario} align="center" gap={2} mb={i < 2 ? 3 : 0}>
                  <Text fontSize="13px">{rankEmoji[i]}</Text>
                  <Box flex={1} overflow="hidden">
                    <Text fontSize="11px" fontWeight="700" color="white" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {u.Usuario}
                    </Text>
                    <Box bg="rgba(255,255,255,0.07)" borderRadius="3px" h="4px" mt={1} overflow="hidden">
                      <Box bg={RANK_COLORS[i]} h="100%" w={`${(val / max) * 100}%`} style={{ transition: "width 0.6s" }} />
                    </Box>
                  </Box>
                  <Text fontSize="11px" fontWeight="800" color={RANK_COLORS[i]} flexShrink={0}>
                    {formatNumber(val)}
                  </Text>
                </Flex>
              )
            })}
          </Box>
        </Flex>
      </Box>

      {/* ── RODAPÉ ── */}
      <Flex
        bg="rgba(4,7,15,0.97)"
        h="42px"
        align="center"
        justify="space-between"
        px={6}
        color="white"
        fontSize="11px"
        borderTop="1.5px solid rgba(30,58,138,0.5)"
        flexShrink={0}
      >
        <Flex gap={6} align="center">
          <Text color="rgba(255,255,255,0.35)">{sortedData.length} separadores ativos</Text>
          <Text color="rgba(255, 255, 255, 0.2)">·</Text>
          <Text color="rgba(255,255,255,0.35)">Atualiza a cada 60s</Text>
        </Flex>

        <Flex align="center" gap={2}>
          <Box
            w="6px" h="6px" borderRadius="50%"
            bg={isLive ? "#22C55E" : "#EF4444"}
            style={{ animation: isLive ? "livePulse 1.4s infinite" : "none" }}
          />
          <Text fontWeight="700" color={isLive ? "#22C55E" : "#EF4444"} letterSpacing="1px" textTransform="uppercase" fontSize="10px">
            {isLive ? "Monitoramento ativo" : "Reconectando..."}
          </Text>
        </Flex>

        <Text fontWeight="700" fontFamily="monospace" color="rgba(255,255,255,0.5)">
          {currentTime.toLocaleDateString('pt-BR')} · {currentTime.toLocaleTimeString('pt-BR')}
        </Text>
      </Flex>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes livePulse {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
      `}</style>
    </Box>
  )
}

export default App