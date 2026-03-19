import { useState, useEffect, useCallback } from 'react';
import { generatePalette, getTextColor, type ColorInfo } from './utils/colorUtils';
import './App.css';

function App() {
  const [colors, setColors] = useState<ColorInfo[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generateNewPalette = useCallback(() => {
    const newColors = generatePalette(5);
    setColors(newColors);
  }, []);

  useEffect(() => {
    generateNewPalette();
  }, [generateNewPalette]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'r' || e.key === 'R') {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
          return;
        }
        e.preventDefault();
        generateNewPalette();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [generateNewPalette]);

  const copyToClipboard = async (hex: string, index: number) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1000);
    } catch {
      console.error('Failed to copy');
    }
  };

  if (colors.length === 0) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <h1>随机配色生成器</h1>
      </header>

      <main className="palette">
        {colors.map((color, index) => {
          const textColor = getTextColor(color.hsl);
          return (
            <div
              key={index}
              className="color-block"
              style={{ backgroundColor: color.hex }}
              onClick={() => copyToClipboard(color.hex, index)}
            >
              <span
                className="color-code"
                style={{ color: textColor }}
              >
                {copiedIndex === index ? 'Copied!' : color.hex}
              </span>
            </div>
          );
        })}
      </main>

      <footer className="footer">
        <p>点击色块复制 / 空格键或 R 键刷新</p>
      </footer>
    </div>
  );
}

export default App;
