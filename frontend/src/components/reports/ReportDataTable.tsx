import { Card, CardContent, Typography } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { ReportData } from '../../constants/reportDefinitions'

interface Props {
  data: ReportData | null
  loading: boolean
}

export default function ReportDataTable({ data, loading }: Props) {
  if (!data) return null

  const columns: GridColDef[] = data.columns.map((col) => ({
    field: col.key,
    headerName: col.label,
    flex: 1,
    minWidth: 120,
  }))

  const rows = data.rows.map((row, index) => ({ id: index, ...row }))

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Detailed data</Typography>
        <BoxTable>
          <DataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            autoHeight
            pageSizeOptions={[10, 25, 50]}
            disableRowSelectionOnClick
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          />
        </BoxTable>
      </CardContent>
    </Card>
  )
}

function BoxTable({ children }: { children: React.ReactNode }) {
  return <div style={{ width: '100%' }}>{children}</div>
}

interface LowStockProps {
  items?: ReportData['low_stock']
}

export function LowStockTable({ items }: LowStockProps) {
  if (!items?.length) return null

  const columns: GridColDef[] = [
    { field: 'sku', headerName: 'SKU', width: 120 },
    { field: 'name', headerName: 'Drug', flex: 1 },
    { field: 'stock', headerName: 'Stock', width: 100 },
    { field: 'reorder_level', headerName: 'Reorder level', width: 130 },
  ]

  const rows = items.map((row, index) => ({ id: index, ...row }))

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom color="error">Low stock alerts</Typography>
        <div style={{ width: '100%' }}>
          <DataGrid rows={rows} columns={columns} autoHeight pageSizeOptions={[5, 10]} disableRowSelectionOnClick />
        </div>
      </CardContent>
    </Card>
  )
}
