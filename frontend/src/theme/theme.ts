import { createTheme, Theme } from '@mui/material/styles'

const getStoredTheme = () => {
  const stored = localStorage.getItem('theme')
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return null
    }
  }
  return null
}

export const getTheme = (): Theme => {
  const stored = getStoredTheme()
  const mode = stored?.mode || 'light'
  const primaryColor = stored?.primaryColor || '#1976d2'
  const secondaryColor = stored?.secondaryColor || '#dc004e'

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryColor,
      },
      secondary: {
        main: secondaryColor,
      },
    },
    shape: {
      borderRadius: stored?.borderRadius || 8,
    },
    typography: {
      fontFamily: stored?.fontFamily || '"Roboto", "Helvetica", "Arial", sans-serif',
    },
  })
}

export const saveTheme = (theme: any) => {
  localStorage.setItem('theme', JSON.stringify(theme))
}
