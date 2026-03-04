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
  themeConfig: ThemeConfig
  updateTheme: (updates: Partial<ThemeConfig>) => void
  hydrateFromUser: (prefs: Record<string, unknown> | null | undefined) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const defaultTheme: ThemeConfig = {
  primary: '#1976d2',
  secondary: '#dc004e',
  borderRadius: 8,
  density: 'comfortable' as const,
  gradientPreset: '',
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<PaletteMode>(() => {
    const saved = localStorage.getItem('themeMode')
    return (saved as PaletteMode) || 'light'
  })

  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    const saved = localStorage.getItem('themeConfig')
    if (!saved) return defaultTheme
    try {
      return { ...defaultTheme, ...(JSON.parse(saved) as Partial<ThemeConfig>) }
    } catch {
      return defaultTheme
    }
  })

  const hydrateFromUser = (prefs: Record<string, unknown> | null | undefined) => {
    if (prefs && typeof prefs === 'object') {
      setThemeConfig((prev) => ({
        ...prev,
        primary: (prefs.primary as string) ?? prev.primary,
        secondary: (prefs.secondary as string) ?? prev.secondary,
        borderRadius: Number(prefs.borderRadius) ?? prev.borderRadius,
        gradientPreset: (prefs.gradientPreset as string) ?? prev.gradientPreset,
      }))
      if (prefs.mode === 'dark' || prefs.mode === 'light') setMode(prefs.mode as PaletteMode)
    }
  }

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
    setThemeConfig((prev: ThemeConfig) => ({ ...prev, ...updates }))
  }

  return (
    <ThemeContext.Provider value={{ mode, toggleMode, theme, themeConfig, updateTheme, hydrateFromUser }}>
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
