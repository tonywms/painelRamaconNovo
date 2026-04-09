"use client"

import { Box, Flex, Text, Image } from "@chakra-ui/react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Cell } from "recharts" 
import { useState, useEffect, useMemo, useRef } from "react" // NOVO
import "./App.css"
import logoWms from '../src/assets/expertosbranco.png'

interface ChartData {
  Usuario: string
  QtdSku: number
  QtdItens?: number
  QtdPedidos?: number
}

function App() {
  const [data, setData] = useState<ChartData[]>([])
  const [chartKey, setChartKey] = useState<"QtdSku" | "QtdItens" | "QtdPedidos">("QtdSku")
  const [currentTime, setCurrentTime] = useState(new Date())

  const [hideCursor, setHideCursor] = useState(false) // NOVO

  const prevOrder = useRef<string[]>([]) // NOVO

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // NOVO - fullscreen automático
  useEffect(() => {
    const goFullscreen = () => {
      const el = document.documentElement
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {})
      }
    }
    goFullscreen()
  }, [])

  // NOVO - esconder cursor
  useEffect(() => {
    let timeout: any

    const handleMove = () => {
      setHideCursor(false)
      clearTimeout(timeout)
      timeout = setTimeout(() => setHideCursor(true), 3000)
    }

    window.addEventListener("mousemove", handleMove)
    handleMove()

    return () => {
      window.removeEventListener("mousemove", handleMove)
    }
  }, [])

  useEffect(() => {
    const fetchData = () => {
      fetch("http://192.168.0.3:3002/acompanhamento/separacao")
        .then((response) => response.json())
        .then((fetchedData) => {
          const filteredData = fetchedData
            .filter((item: ChartData) => 
              item.Usuario && 
              item.Usuario.trim() !== "" && 
              item.Usuario.toUpperCase() !== "EXCLUIDO" &&
              item.Usuario.toUpperCase() !== "EXCLUÍDO"
            )
          
          setData(filteredData)
        })
        .catch((error) => console.error("Error fetching data:", error))
    }
    fetchData()
    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [])

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => (b[chartKey] || 0) - (a[chartKey] || 0));
  }, [data, chartKey]);

  // NOVO - detectar mudança de ranking
  const chartKeyDynamic = useMemo(() => {
    const currentOrder = sortedData.map(i => i.Usuario)
    const prev = prevOrder.current

    const changed = JSON.stringify(currentOrder) !== JSON.stringify(prev)

    prevOrder.current = currentOrder

    return changed ? currentOrder.join("-") : "static"
  }, [sortedData])

  const handleChartKeyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setChartKey(event.target.value as "QtdSku" | "QtdItens" | "QtdPedidos")
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setChartKey((prev) => prev === "QtdPedidos" ? "QtdSku" : "QtdPedidos")
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  const totalSku = sortedData.reduce((acc, curr) => acc + (curr.QtdSku || 0), 0)
  const totalItens = sortedData.reduce((acc, curr) => acc + (curr.QtdItens || 0), 0)
  const totalPedidos = sortedData.reduce((acc, curr) => acc + (curr.QtdPedidos || 0), 0)

  const formatNumber = (value: number) => {
    return value?.toLocaleString('pt-BR') || '0'
  }

  //const chartHeight = Math.max(400, sortedData.length * 28)

  return (
    <Box 
      h="100vh" 
      display="flex" 
      flexDirection="column" 
      overflow="hidden" 
      bg="#050505"
      cursor={hideCursor ? "none" : "default"} // NOVO
    >

      {/* HEADER */}
      <Flex 
        bg="rgba(0,0,0,0.85)"
        color="white" 
        h="70px" 
        alignItems="center" 
        px={6} 
        justifyContent="space-between"
        borderBottom="2px solid #1E3A8A"
        flexShrink={0}
        style={{ backdropFilter: "blur(6px)" }}
      >
        <Flex alignItems="center" gap={3}>
          <Image src={logoWms} alt="WMS Expert Logo" h="50px" filter="brightness(0) invert(1)" />
          <Box>
            <Text fontSize="xs" color="rgba(255,255,255,0.7)">WMS EXPERT</Text>
            <Text fontSize="sm" fontWeight="bold" color="white">Sistema de Gestão</Text>
          </Box>
        </Flex>

        <Box textAlign="center">
          <Text 
            fontSize="2xl" 
            textTransform="uppercase" 
            fontWeight="900" 
            letterSpacing="4px"
          >
            PAINEL DE SEPARAÇÃO
          </Text>
          <Text fontSize="xs" color="#60A5FA">PRODUTIVIDADE EM TEMPO REAL</Text>
        </Box>

        <select 
          value={chartKey} 
          onChange={handleChartKeyChange} 
          style={{ 
            background: '#1E3A8A',
            padding: "8px 14px", 
            fontSize: "13px", 
            fontWeight: "bold",
            border: "2px solid #60A5FA", 
            borderRadius: "8px",
            color: 'white',
            cursor: 'pointer',
            transition: "all 0.3s ease"
          }}
        >
          <option value="QtdSku">📊 Quantidade de SKUs</option>
          <option value="QtdItens">📦 Quantidade de Itens</option>
          <option value="QtdPedidos">🎯 Quantidade de Pedidos</option>
        </select>
      </Flex>
      
      {/* CHART */}
      <Box flex={1} p={4} minH={0} overflow="hidden">
        <Box 
          w="100%" 
          h="100%" 
          bg="rgba(255,255,255,0.96)"
          borderRadius="16px" 
          p={4}
          boxShadow="0 10px 40px rgba(0,0,0,0.35)"
          style={{ backdropFilter: "blur(6px)" }}
          position="relative" // NOVO
        >

          {/* 🥇 TOP 1 */}
          {sortedData[0] && (
            <Box
              position="absolute"
              top="20px"
              right="40px"
              zIndex={10}
              textAlign="right"
              style={{ animation: "pulse 1.5s infinite" }}
            >
              <Text fontSize="lg" fontWeight="900" color="#22C55E">
                🥇 TOP 1
              </Text>
              <Text fontSize="md" fontWeight="bold" color="#000">
                {sortedData[0].Usuario}
              </Text>
            </Box>
          )}

          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              key={chartKeyDynamic} // NOVO 🔥
              layout="vertical"
              data={sortedData}
              margin={{ top: 5, right: 95, left: 10, bottom: 5 }}
              barCategoryGap={10}
              barGap={0}
            >
              <CartesianGrid stroke="#E5E7EB" strokeOpacity={0.4} horizontal={false} />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="Usuario" 
                type="category" 
                width={140}
                tick={{ 
                  fontSize: 11, 
                  fontWeight: '600', 
                  fill: '#1E3A8A'
                }}
                axisLine={false}
                tickLine={false}
              />

              <Bar
                dataKey={chartKey}
                radius={[0, 6, 6, 0]}
                maxBarSize={26}
                isAnimationActive={true}
                animationDuration={800}
                animationEasing="ease-out"
                label={(props: any) => {
                  const { x, y, width, value, index } = props;
                  return (
                    <text 
                      x={x + width + 6} 
                      y={y + 19} 
                      fill={index === 0 ? "#22C55E" : "#000000"} 
                      fontSize={index === 0 ? "15" : "13"} 
                      fontWeight="900" 
                      textAnchor="start"
                      style={{ fontFamily: 'Arial Black, sans-serif' }}
                    >
                      {formatNumber(value)}
                    </text>
                  );
                }}
              >
                {sortedData.map((_entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={
                      index === 0 ? "#22C55E" :
                      index === 1 ? "#3B82F6" :
                      index === 2 ? "#6366F1" :
                      "#93C5FD"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Box>

      {/* FOOTER */}
      <Flex 
        bg="rgba(0,0,0,0.9)"
        h="45px" 
        align="center" 
        justify="space-between" 
        px={6} 
        color="white" 
        fontSize="xs"
        borderTop="2px solid #1E3A8A"
        flexShrink={0}
      >
        <Flex gap={8}>
          <Box textAlign="center">
            <Text fontSize="10px" letterSpacing="1px" color="#60A5FA">TOTAL SKUs</Text>
            <Text fontWeight="bold">{formatNumber(totalSku)}</Text>
          </Box>
          <Box textAlign="center">
            <Text fontSize="10px" letterSpacing="1px" color="#60A5FA">TOTAL ITENS</Text>
            <Text fontWeight="bold">{formatNumber(totalItens)}</Text>
          </Box>
          <Box textAlign="center">
            <Text fontSize="10px" letterSpacing="1px" color="#60A5FA">TOTAL PEDIDOS</Text>
            <Text fontWeight="bold">{formatNumber(totalPedidos)}</Text>
          </Box>
        </Flex>
        
        <Text fontWeight="bold" color="#60A5FA">
          🚀 MONITORAMENTO EM TEMPO REAL 🚀
        </Text>
        
        <Text fontWeight="bold" fontFamily="monospace">
          📅 {currentTime.toLocaleDateString('pt-BR')} | ⏰ {currentTime.toLocaleTimeString('pt-BR')}
        </Text>
      </Flex>

      {/* NOVO - animação */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.15); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}
      </style>
    </Box>
  )
}

export default App