import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import { FilterAlt, Refresh } from '@mui/icons-material'
import { ReportFilters, STATUS_OPTIONS, MOVEMENT_TYPES, PAYMENT_METHODS, GENDER_OPTIONS } from '../../constants/reportDefinitions'

interface DepartmentOption {
  id: number
  name: string
}

interface Props {
  reportKey: string
  filters: ReportFilters
  departments: DepartmentOption[]
  loading: boolean
  onChange: (filters: ReportFilters) => void
  onApply: () => void
}

export default function ReportFiltersBar({
  reportKey,
  filters,
  departments,
  loading,
  onChange,
  onApply,
}: Props) {
  const set = (patch: Partial<ReportFilters>) => onChange({ ...filters, ...patch })

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <FilterAlt color="action" />
          <Typography variant="h6">Filters</Typography>
        </Box>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="Start date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={filters.start_date}
              onChange={(e) => set({ start_date: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              label="End date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              value={filters.end_date}
              onChange={(e) => set({ end_date: e.target.value })}
            />
          </Grid>

          {STATUS_OPTIONS[reportKey] && (
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Status"
                fullWidth
                value={filters.status ?? ''}
                onChange={(e) => set({ status: e.target.value || undefined })}
              >
                {STATUS_OPTIONS[reportKey].map((o) => (
                  <MenuItem key={o.value || 'all'} value={o.value}>{o.label}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          {reportKey === 'appointments' && (
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Department"
                fullWidth
                value={filters.department_id ?? ''}
                onChange={(e) => set({ department_id: e.target.value || undefined })}
              >
                <MenuItem value="">All departments</MenuItem>
                {departments.map((d) => (
                  <MenuItem key={d.id} value={String(d.id)}>{d.name}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          {reportKey === 'inventory' && (
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Movement type"
                fullWidth
                value={filters.movement_type ?? ''}
                onChange={(e) => set({ movement_type: e.target.value || undefined })}
              >
                {MOVEMENT_TYPES.map((o) => (
                  <MenuItem key={o.value || 'all'} value={o.value}>{o.label}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          {reportKey === 'payments' && (
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Payment method"
                fullWidth
                value={filters.method ?? ''}
                onChange={(e) => set({ method: e.target.value || undefined })}
              >
                {PAYMENT_METHODS.map((o) => (
                  <MenuItem key={o.value || 'all'} value={o.value}>{o.label}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          {reportKey === 'patients' && (
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                select
                label="Gender"
                fullWidth
                value={filters.gender ?? ''}
                onChange={(e) => set({ gender: e.target.value || undefined })}
              >
                {GENDER_OPTIONS.map((o) => (
                  <MenuItem key={o.value || 'all'} value={o.value}>{o.label}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          <Grid item xs={12} sm={6} md={3}>
            <Button
              variant="contained"
              startIcon={<Refresh />}
              onClick={onApply}
              disabled={loading}
              fullWidth
            >
              Apply filters
            </Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
