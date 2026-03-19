import { useState, useEffect, useCallback } from 'react'
import './App.css'

interface Color {
  hex: string
  hsl: { h: number; s: number; l: number }
}

function generateRandomColor(): Color {
  const h = Math.floor(Math.random() * 360)
  const s = Math.floor(Math.random() * 26) + 60
  const l = Math.floor(Math.random() * 46) + 40
  
  return {
    hex: hslToHex(h, s, l),
    hsl: { h, s, l }
  }
}

function hslToHex(h: number, s: number, l: number): string {
  const sPercent = s / 100
  const lPercent = l / 100
  
  const c = (1 - Math.abs(2 * lPercent - 1)) * sPercent
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = lPercent - c / 2
  
  let r = 0, g = 0, b = 0
  
  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c
  } else if (h >= 300 && h < 360) {
    r = c; g = 0; b = x
  }
  
  const rHex = Math.round((r + m) * 255).toString(16).padStart(2, '0')
  const gHex = Math.round((g + m) * 255).toString(16).padStart(2, '0')
  const bHex = Math.round((b + m) * 255).toString(16).padStart(2, '0')
  
  return `#${rHex}${gHex}${bHex}`.toUpperCase()
}

function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  
  return luminance > 0.5 ? '#1a1a1a' : '#ffffff'
}

function generatePalette(): Color[] {
  return Array.from({ length: 5 }, () => generateRandomColor())
}

function App() {
  const [colors, setColors] = useState<Color[]>(generatePalette)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const refreshColors = useCallback(() => {
    setColors(generatePalette())
  }, [])

  const copyToClipboard = useCallback(async (hex: string, index: number) => {
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 1000)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key.toLowerCase() === 'r') {
        e.preventDefault()
        refreshColors()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [refreshColors])

  return (
    <div className="app">
      <header className="header">
        <h1>随机颜色生成器</h1>
      </header>

      <main className="main">
        <div className="palette">
          {colors.map((color, index) => (
            <div
              key={index}
              className="color-card"
              style={{ backgroundColor: color.hex }}
              onClick={() => copyToClipboard(color.hex, index)}
            >
              <span
                className="color-code"
                style={{ color: getContrastColor(color.hex) }}
              >
                {color.hex}
              </span>
              {copiedIndex === index && (
                <div
                  className="copied-toast"
                  style={{ color: getContrastColor(color.hex) }}
                >
                  Copied!
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      <footer className="footer">
        <p>点击色块复制颜色代码</p>
        <p>按空格键或 R 键刷新配色</p>
      </footer>
    </div>
  )
}

export default App
