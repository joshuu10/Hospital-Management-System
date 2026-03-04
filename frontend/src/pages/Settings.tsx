import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Slider,
  ToggleButtonGroup,
  ToggleButton,
  Divider,
} from '@mui/material'
import { Palette, Gradient, FormatSize } from '@mui/icons-material'
import { useTheme } from '../contexts/ThemeContext'
import { useSnackbar } from 'notistack'

const GRADIENT_PRESETS = [
  { name: 'Ocean', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: 'Sunset', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: 'Forest', value: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' },
  { name: 'Midnight', value: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)' },
  { name: 'Warm', value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
]

export default function Settings() {
  const { updateTheme, themeConfig, mode, toggleMode } = useTheme()
  const { enqueueSnackbar } = useSnackbar()
  const [primary, setPrimary] = useState(themeConfig.primary)
  const [secondary, setSecondary] = useState(themeConfig.secondary)
  const [borderRadius, setBorderRadius] = useState(themeConfig.borderRadius)
  const [fontScale, setFontScale] = useState(100)

  useEffect(() => {
    setPrimary(themeConfig.primary)
    setSecondary(themeConfig.secondary)
    setBorderRadius(themeConfig.borderRadius)
  }, [themeConfig.primary, themeConfig.secondary, themeConfig.borderRadius])

  const handlePrimaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setPrimary(v)
    updateTheme({ primary: v })
  }

  const handleSecondaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    setSecondary(v)
    updateTheme({ secondary: v })
  }

  const handleBorderRadiusChange = (_: Event, value: number | number[]) => {
    const v = Array.isArray(value) ? value[0] : value
    setBorderRadius(v)
    updateTheme({ borderRadius: v })
  }

  const handleGradientPreset = (gradient: string) => {
    updateTheme({ gradientPreset: gradient })
    enqueueSnackbar('Gradient applied (use in custom components)', { variant: 'info' })
  }

  const handleSave = async () => {
    const payload = { primary, secondary, borderRadius, gradientPreset: themeConfig.gradientPreset, mode }
    updateTheme({ primary, secondary, borderRadius })
    try {
      await import('../services/api').then(({ api }) => api.post('/settings/theme', { theme: payload }))
      enqueueSnackbar('Theme saved', { variant: 'success' })
    } catch {
      enqueueSnackbar('Theme saved locally (could not sync to server)', { variant: 'info' })
    }
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Palette /> Theme / Appearance
            </Typography>
            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Light / Dark mode
              </Typography>
              <ToggleButtonGroup
                value={mode}
                exclusive
                onChange={() => toggleMode()}
                size="small"
                sx={{ mt: 1 }}
              >
                <ToggleButton value="light">Light</ToggleButton>
                <ToggleButton value="dark">Dark</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Primary color
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <input
                  type="color"
                  value={primary}
                  onChange={handlePrimaryChange}
                  style={{ width: 48, height: 36, border: 'none', borderRadius: 4, cursor: 'pointer' }}
                />
                <TextField
                  size="small"
                  value={primary}
                  onChange={(e) => { setPrimary(e.target.value); updateTheme({ primary: e.target.value }) }}
                  sx={{ flex: 1 }}
                />
              </Box>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Secondary color
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <input
                  type="color"
                  value={secondary}
                  onChange={handleSecondaryChange}
                  style={{ width: 48, height: 36, border: 'none', borderRadius: 4, cursor: 'pointer' }}
                />
                <TextField
                  size="small"
                  value={secondary}
                  onChange={(e) => { setSecondary(e.target.value); updateTheme({ secondary: e.target.value }) }}
                  sx={{ flex: 1 }}
                />
              </Box>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Border radius: {borderRadius}px
              </Typography>
              <Slider
                value={borderRadius}
                onChange={handleBorderRadiusChange}
                min={0}
                max={24}
                valueLabelDisplay="auto"
                sx={{ mt: 1 }}
              />
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <FormatSize /> Font scale: {fontScale}%
              </Typography>
              <Slider
                value={fontScale}
                onChange={(_, v) => setFontScale(Array.isArray(v) ? v[0] : v)}
                min={80}
                max={140}
                valueLabelDisplay="auto"
                sx={{ mt: 1 }}
              />
            </Box>

            <Button variant="contained" onClick={handleSave} sx={{ mt: 2 }}>
              Save theme
            </Button>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Gradient /> Gradient presets
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Apply a gradient style (for headers/cards). Stored in theme config.
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {GRADIENT_PRESETS.map((preset) => (
                <Button
                  key={preset.name}
                  variant="outlined"
                  size="small"
                  onClick={() => handleGradientPreset(preset.value)}
                  sx={{
                    background: preset.value,
                    color: 'white',
                    border: 'none',
                    '&:hover': { opacity: 0.9, border: 'none' },
                  }}
                >
                  {preset.name}
                </Button>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}
