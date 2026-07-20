import { useEffect, useState, useCallback } from 'react'
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Alert,
} from '@mui/material'
import { Assessment } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import { api } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import ReportFiltersBar from '../components/reports/ReportFiltersBar'
import ReportCharts, { ReportExportMenu, ReportSummaryCards } from '../components/reports/ReportCharts'
import ReportDataTable, { LowStockTable } from '../components/reports/ReportDataTable'
import {
  ReportData,
  ReportDefinition,
  ReportFilters,
  defaultDateRange,
} from '../constants/reportDefinitions'

export default function Reports() {
  const { user } = useAuth()
  const { enqueueSnackbar } = useSnackbar()
  const [reports, setReports] = useState<ReportDefinition[]>([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState(0)
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([])
  const [filters, setFilters] = useState<ReportFilters>(defaultDateRange())

  const activeReport = reports[activeTab]

  useEffect(() => {
    api.get('/reports/types')
      .then((res) => {
        const list = res.data?.reports ?? []
        setReports(list)
      })
      .catch(() => enqueueSnackbar('Failed to load available reports', { variant: 'error' }))
      .finally(() => setReportsLoading(false))
  }, [enqueueSnackbar])

  useEffect(() => {
    api.get('/departments')
      .then((res) => {
        const d = res.data?.data ?? res.data
        setDepartments(Array.isArray(d) ? d : [])
      })
      .catch(() => {})
  }, [])

  const fetchReport = useCallback(async (reportKey: string, currentFilters: ReportFilters) => {
    setLoading(true)
    try {
      const params = Object.fromEntries(
        Object.entries(currentFilters).filter(([, v]) => v !== undefined && v !== '')
      )
      const res = await api.get(`/reports/${reportKey}`, { params })
      setData(res.data)
    } catch (err: unknown) {
      setData(null)
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to load report'
      enqueueSnackbar(message, { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }, [enqueueSnackbar])

  useEffect(() => {
    if (activeReport?.key) {
      fetchReport(activeReport.key, filters)
    }
  }, [activeReport?.key, fetchReport])

  const handleApplyFilters = () => {
    if (activeReport?.key) fetchReport(activeReport.key, filters)
  }

  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    if (!activeReport) return
    setExporting(true)
    try {
      const params = {
        ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== '')),
        format,
      }
      const response = await api.get(`/reports/${activeReport.key}/export`, {
        params,
        responseType: 'blob',
      })
      const ext = format === 'excel' ? 'xlsx' : format
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${activeReport.key}-report.${ext}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      enqueueSnackbar(`Report exported as ${format.toUpperCase()}`, { variant: 'success' })
    } catch {
      enqueueSnackbar('Export failed', { variant: 'error' })
    } finally {
      setExporting(false)
    }
  }

  const primaryRole = user?.roles?.[0]?.name ?? ''

  if (reportsLoading) {
    return <Typography>Loading reports...</Typography>
  }

  if (!reports.length) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>Reports</Typography>
        <Alert severity="info">No reports are available for your role ({primaryRole || 'unknown'}).</Alert>
      </Box>
    )
  }

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Assessment color="primary" />
        <Typography variant="h4">Reports</Typography>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Role-based analytics for {primaryRole.replace('_', ' ')}. Use filters and export to CSV, Excel, or PDF.
      </Typography>

      <Tabs
        value={activeTab}
        onChange={(_, v) => setActiveTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
      >
        {reports.map((r) => (
          <Tab key={r.key} label={r.title} />
        ))}
      </Tabs>

      {activeReport && (
        <>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            {activeReport.description}
          </Typography>

          <ReportFiltersBar
            reportKey={activeReport.key}
            filters={filters}
            departments={departments}
            loading={loading}
            onChange={setFilters}
            onApply={handleApplyFilters}
          />

          <ReportExportMenu onExport={handleExport} exporting={exporting} />

          <ReportSummaryCards summary={data?.summary ?? []} />

          <ReportCharts data={data} loading={loading} />

          {activeReport.key === 'inventory' && <LowStockTable items={data?.low_stock} />}

          <ReportDataTable data={data} loading={loading} />
        </>
      )}
    </Box>
  )
}
