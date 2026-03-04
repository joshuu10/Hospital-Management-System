import { Box, Typography, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import BlockIcon from '@mui/icons-material/Block'

export default function AccessDenied({ message = 'Access denied.' }: { message?: string }) {
  const navigate = useNavigate()

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        gap: 2,
      }}
    >
      <BlockIcon sx={{ fontSize: 80, color: 'error.main' }} />
      <Typography variant="h5">Access Denied</Typography>
      <Typography color="text.secondary">{message}</Typography>
      <Button variant="contained" onClick={() => navigate(-1)}>
        Go back
      </Button>
    </Box>
  )
}
