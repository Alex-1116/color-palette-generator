import { useState, useEffect, useCallback } from 'react'
interface Color {
 hex: string
 rgb: {
 r: number
 g: number
 b: number
 }
 hsl: {
 h: number
 s: number
 l: number
 }
}
function App() {
 const [colors, setColors] = useState<Color[]>([])
 const [showCopied, setShowCopied] = useState(false)
 const hslToRgb = (h: number, s: number, l: number): {
 r: number
 g: number
 b: number
 } => {
 const c = (1 - Math.abs(2 * l - 1)) * s
 const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
 const m = l - c / 2
 let r = 0, g = 0, b = 0
 if (h >= 0 && h < 60) {
 r = c; g = x; b = 0
 }
 else if (h >= 60 && h < 120) {
 r = x; g = c; b = 0
 }
 else if (h >= 120 && h < 180) {
 r = 0; g = c; b = x
 }
 else if (h >= 180 && h < 240) {
 r = 0; g = x; b = c
 }
 else if (h >= 240 && h < 300) {
 r = x; g = 0; b = c
 }
 else if (h >= 300 && h < 360) {
 r = c; g = 0; b = x
 }
 return {
 r: Math.round((r + m) * 255),
 g: Math.round((g + m) * 255),
 b: Math.round((b + m) * 255)
 }
 }
 const rgbToHex = (r: number, g: number, b: number): string => {
 return '#' + [r, g, b].map(x => {
 const hex = x.toString(16)
 return hex.length === 1 ? '0' + hex : hex
 }).join('').toUpperCase()
 }
 const getLuminance = (r: number, g: number, b: number): number => {
 const a = [r, g, b].map(v => {
 v /= 255
 return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
 })
 return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
 }
 const getContrastRatio = (l1: number, l2: number): number => {
 const lighter = Math.max(l1, l2)
 const darker = Math.min(l1, l2)
 return (lighter + 0.05) / (darker + 0.05)
 }
 const getTextColor = (r: number, g: number, b: number): string => {
 const luminance = getLuminance(r, g, b)
 const whiteContrast = getContrastRatio(luminance, 1.0)
 const blackContrast = getContrastRatio(luminance, 0.0)
 if (whiteContrast >= 4.5) {
 return '#FFFFFF'
 } else if (blackContrast >= 4.5) {
 return '#000000'
 }
 return luminance > 0.5 ? '#000000' : '#FFFFFF'
 }
 const generateColor = useCallback((): Color => {
 const h = Math.floor(Math.random() * 361)
 const s = Math.floor(Math.random() * 26) + 60
 const l = Math.floor(Math.random() * 46) + 40
 const { r, g, b } = hslToRgb(h, s / 100, l / 100)
 const hex = rgbToHex(r, g, b)
 return {
 hex,
 rgb: { r, g, b },
 hsl: { h, s, l }
 }
 }, [])
 const generatePalette = useCallback(() => {
 const newColors: Color[] = []
 for (let i = 0; i < 5; i++) {
 newColors.push(generateColor())
 }
 setColors(newColors)
 }, [generateColor])
 const copyToClipboard = async (hex: string) => {
 try {
 await navigator.clipboard.writeText(hex)
 setShowCopied(true)
 setTimeout(() => {
 setShowCopied(false)
 }, 1000)
 }
 catch (err) {
 console.error('Failed to copy:', err)
 }
 }
 useEffect(() => {
 generatePalette()
 }, [generatePalette])
 useEffect(() => {
 const handleKeyDown = (e: KeyboardEvent) => {
 if (e.code === 'Space' || e.code === 'KeyR') {
 e.preventDefault()
 generatePalette()
 }
 }
 window.addEventListener('keydown', handleKeyDown)
 return () => window.removeEventListener('keydown', handleKeyDown)
 }, [generatePalette])
 return (<div className="min-h-screen bg-gray-50 flex flex-col">
 <header className="py-8 text-center">
 <h1 className="text-3xl font-bold text-gray-800">随机颜色生成器</h1>
 <p className="text-gray-500 mt-2">按空格键或 R 键刷新配色</p>
 </header>
 
 <main className="flex-1 flex items-center justify-center px-4">
 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 max-w-6xl w-full">
 {colors.map((color, index) => (<div key={index} className="flex flex-col items-center cursor-pointer group" onClick={() => copyToClipboard(color.hex)}>
 <div className="w-full aspect-square rounded-xl shadow-lg transition-transform duration-300 group-hover:scale-105 relative overflow-hidden" style={{ backgroundColor: color.hex }}>
 <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
 <span className="text-sm font-medium px-4 py-2 rounded-full" style={{ color: getTextColor(color.rgb.r, color.rgb.g, color.rgb.b), textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
 点击复制
 </span>
 </div>
 </div>
 <div className="mt-3 text-center">
 <span className="text-lg font-mono font-semibold text-gray-700">
 {color.hex}
 </span>
 </div>
 </div>))}
 </div>
 </main>

 <footer className="py-6 text-center">
 <p className="text-gray-400 text-sm">点击色块复制颜色代码</p>
 </footer>

 {showCopied && (<div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black bg-opacity-80 text-white px-8 py-4 rounded-lg text-xl font-medium z-50 animate-pulse">
 Copied!
 </div>)}
 </div>)
}
export default App

