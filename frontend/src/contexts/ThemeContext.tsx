import { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react'
import { createTheme, ThemeProvider as MUIThemeProvider, Theme } from '@mui/material/styles'
import { PaletteMode } from '@mui/material'

interface ThemeConfig {
  primary: string
  secondary: string
  borderRadius: number
  density: string
  gradientPreset?: string
}

interface ThemeContextType {
  mode: PaletteMode
  toggleMode: () => void
  theme: Theme
  updateTheme: (updates: Partial<ThemeConfig>) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const defaultTheme = {
  primary: '#1976d2',
  secondary: '#dc004e',
  borderRadius: 8,
  density: 'comfortable' as const,
  gradientPreset: '' as string,
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<PaletteMode>(() => {
    const saved = localStorage.getItem('themeMode')
    return (saved as PaletteMode) || 'light'
  })

  const [themeConfig, setThemeConfig] = useState(() => {
    const saved = localStorage.getItem('themeConfig')
    return saved ? JSON.parse(saved) : defaultTheme
  })

  const theme = useMemo(() => {
    return createTheme({
      palette: {
        mode,
        primary: {
          main: themeConfig.primary,
        },
        secondary: {
          main: themeConfig.secondary,
        },
      },
      shape: {
        borderRadius: themeConfig.borderRadius,
      },
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              borderRadius: themeConfig.borderRadius,
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: themeConfig.borderRadius * 1.5,
            },
          },
        },
      },
    })
  }, [mode, themeConfig])

  useEffect(() => {
    localStorage.setItem('themeMode', mode)
  }, [mode])

  useEffect(() => {
    localStorage.setItem('themeConfig', JSON.stringify(themeConfig))
  }, [themeConfig])

  const toggleMode = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const updateTheme = (updates: Partial<ThemeConfig>) => {
    setThemeConfig((prev) => ({ ...prev, ...updates }))
  }

  return (
    <ThemeContext.Provider value={{ mode, toggleMode, theme, updateTheme }}>
      <MUIThemeProvider theme={theme}>
        {children}
      </MUIThemeProvider>
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
