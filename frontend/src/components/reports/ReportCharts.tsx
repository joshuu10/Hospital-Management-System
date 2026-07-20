import { Box, Button, ButtonGroup, Card, CardContent, Typography } from '@mui/material'
import { Download, PictureAsPdf, TableChart } from '@mui/icons-material'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { ReportData, getXAxisKey } from '../../constants/reportDefinitions'

interface Props {
  data: ReportData | null
  loading: boolean
}

export default function ReportCharts({ data, loading }: Props) {
  if (loading || !data) {
    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography color="text.secondary">Loading chart...</Typography>
        </CardContent>
      </Card>
    )
  }

  const xKey = getXAxisKey(data)
  const yKey = data.chart_keys[0] ?? 'count'

  return (
    <Box sx={{ mb: 3 }}>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Chart</Typography>
          <ResponsiveContainer width="100%" height={320}>
            {data.chart_type === 'line' ? (
              <LineChart data={data.chart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={xKey} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey={yKey} stroke="#1976d2" />
              </LineChart>
            ) : (
              <BarChart data={data.chart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={xKey} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey={yKey} fill="#1976d2" />
              </BarChart>
            )}
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {data.chart_secondary && data.chart_secondary.length > 0 && (
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Breakdown</Typography>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.chart_secondary}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey={Object.keys(data.chart_secondary[0])[0]} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#ed6c02" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}

interface ExportMenuProps {
  onExport: (format: 'csv' | 'excel' | 'pdf') => void
  exporting: boolean
}

export function ReportExportMenu({ onExport, exporting }: ExportMenuProps) {
  return (
    <Box display="flex" justifyContent="flex-end" mb={2}>
      <ButtonGroup variant="outlined" disabled={exporting}>
        <Button startIcon={<TableChart />} onClick={() => onExport('csv')}>CSV</Button>
        <Button startIcon={<Download />} onClick={() => onExport('excel')}>Excel</Button>
        <Button startIcon={<PictureAsPdf />} onClick={() => onExport('pdf')}>PDF</Button>
      </ButtonGroup>
    </Box>
  )
}

interface SummaryCardsProps {
  summary: ReportData['summary']
}

export function ReportSummaryCards({ summary }: SummaryCardsProps) {
  if (!summary?.length) return null

  return (
    <Box display="flex" gap={2} flexWrap="wrap" mb={3}>
      {summary.map((item) => (
        <Card key={item.label} sx={{ minWidth: 180, flex: '1 1 180px' }}>
          <CardContent>
            <Typography color="text.secondary" variant="body2">{item.label}</Typography>
            <Typography variant="h5">{item.value}</Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  )
}
