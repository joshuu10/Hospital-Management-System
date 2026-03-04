import { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Grid,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { Add, MoreVert, Edit, LockReset } from '@mui/icons-material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api } from '../services/api'
import { useSnackbar } from 'notistack'

const userSchema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Min 8 characters').optional().or(z.literal('')),
  password_confirmation: z.string().optional(),
  status: z.enum(['active', 'inactive']),
  roles: z.array(z.string()).optional(),
}).refine((data) => !data.password || data.password === data.password_confirmation, {
  message: 'Passwords must match',
  path: ['password_confirmation'],
})

type UserFormData = z.infer<typeof userSchema>

interface UserRow {
  id: number
  name: string
  email: string
  phone?: string
  status: string
  roles?: { name: string }[]
}

export default function Users() {
  const [rows, setRows] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [resetPasswordId, setResetPasswordId] = useState<number | null>(null)
  const [resetPasswordValue, setResetPasswordValue] = useState('')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null)
  const [rolesList, setRolesList] = useState<{ name: string }[]>([])
  const { enqueueSnackbar } = useSnackbar()

  const { control, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      password_confirmation: '',
      status: 'active',
      roles: [],
    },
  })

  useEffect(() => {
    fetchUsers()
    fetchRoles()
  }, [])

  const fetchRoles = async () => {
    try {
      const res = await api.get('/auth/me')
      const perms = res.data?.permissions ?? []
      if (perms.includes('manage users')) {
        setRolesList([
          { name: 'hospital_admin' },
          { name: 'doctor' },
          { name: 'nurse' },
          { name: 'receptionist' },
          { name: 'lab_technician' },
          { name: 'radiology_technician' },
          { name: 'pharmacist' },
          { name: 'cashier' },
          { name: 'accountant' },
        ])
      }
    } catch {
      setRolesList([])
    }
  }

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users')
      const d = response.data
      const data = d?.data ?? d
      setRows(Array.isArray(data) ? data : (data && typeof data === 'object' && !Array.isArray(data) ? [] : []))
      setLoading(false)
    } catch (error) {
      setLoading(false)
      enqueueSnackbar('Failed to fetch users', { variant: 'error' })
    }
  }

  const onSubmit = async (data: UserFormData) => {
    try {
      const payload: any = {
        name: data.name,
        email: data.email,
        phone: data.phone || undefined,
        status: data.status,
        roles: data.roles,
      }
      if (data.password) payload.password = data.password
      if (data.password_confirmation) payload.password_confirmation = data.password_confirmation
      if (editId) {
        await api.put(`/users/${editId}`, payload)
        enqueueSnackbar('User updated', { variant: 'success' })
      } else {
        await api.post('/users', payload)
        enqueueSnackbar('User created', { variant: 'success' })
      }
      setOpen(false)
      setEditId(null)
      reset()
      fetchUsers()
    } catch (err: any) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to save', { variant: 'error' })
    }
  }

  const handleEdit = (user: UserRow) => {
    setEditId(user.id)
    setValue('name', user.name)
    setValue('email', user.email)
    setValue('phone', user.phone ?? '')
    setValue('status', user.status as 'active' | 'inactive')
    setValue('roles', user.roles?.map((r) => r.name) ?? [])
    setValue('password', '')
    setValue('password_confirmation', '')
    setOpen(true)
    setAnchorEl(null)
  }

  const handleResetPassword = async () => {
    if (!selectedUser || !resetPasswordValue || resetPasswordValue.length < 8) {
      enqueueSnackbar('Password must be at least 8 characters', { variant: 'error' })
      return
    }
    try {
      await api.post(`/users/${selectedUser.id}/reset-password`, {
        password: resetPasswordValue,
        password_confirmation: resetPasswordValue,
      })
      enqueueSnackbar('Password reset', { variant: 'success' })
      setResetPasswordId(null)
      setResetPasswordValue('')
      setSelectedUser(null)
    } catch (err: any) {
      enqueueSnackbar(err.response?.data?.message || 'Failed to reset password', { variant: 'error' })
    }
  }

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Name', width: 180 },
    { field: 'email', headerName: 'Email', width: 220 },
    { field: 'phone', headerName: 'Phone', width: 130 },
    {
      field: 'roles',
      headerName: 'Roles',
      width: 180,
      valueGetter: (params) => params.row.roles?.map((r: { name: string }) => r.name).join(', ') ?? '',
    },
    { field: 'status', headerName: 'Status', width: 100 },
    {
      field: 'actions',
      headerName: '',
      width: 56,
      sortable: false,
      renderCell: (params) => (
        <IconButton
          size="small"
          onClick={(e) => {
            setAnchorEl(e.currentTarget)
            setSelectedUser(params.row)
          }}
        >
          <MoreVert />
        </IconButton>
      ),
    },
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Users</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditId(null); reset(); setOpen(true); }}>
          Add User
        </Button>
      </Box>

      <Box sx={{ height: 500, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
        />
      </Box>

      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>{editId ? 'Edit User' : 'Add User'}</DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Name" fullWidth error={!!errors.name} helperText={errors.name?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Email" fullWidth type="email" disabled={!!editId} error={!!errors.email} helperText={errors.email?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => <TextField {...field} label="Phone" fullWidth />}
                />
              </Grid>
              {!editId && (
                <>
                  <Grid item xs={12}>
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} label="Password" type="password" fullWidth error={!!errors.password} helperText={errors.password?.message} />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Controller
                      name="password_confirmation"
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} label="Confirm Password" type="password" fullWidth error={!!errors.password_confirmation} helperText={errors.password_confirmation?.message} />
                      )}
                    />
                  </Grid>
                </>
              )}
              {editId && (
                <Grid item xs={12}>
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} label="New password (leave blank to keep)" type="password" fullWidth />
                    )}
                  />
                </Grid>
              )}
              <Grid item xs={12}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Switch {...field} checked={field.value === 'active'} onChange={(e) => field.onChange(e.target.checked ? 'active' : 'inactive')} />}
                      label="Active"
                    />
                  )}
                />
              </Grid>
              {rolesList.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">Roles (assign after save if needed via Assign Role)</Typography>
                </Grid>
              )}
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>Save</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={() => selectedUser && handleEdit(selectedUser)}><Edit /> Edit</MenuItem>
        <MenuItem onClick={() => { setResetPasswordId(selectedUser?.id ?? null); setAnchorEl(null); }}><LockReset /> Reset password</MenuItem>
      </Menu>

      <Dialog open={resetPasswordId !== null} onClose={() => { setResetPasswordId(null); setResetPasswordValue(''); }}>
        <DialogTitle>Reset password</DialogTitle>
        <DialogContent>
          <TextField
            label="New password"
            type="password"
            fullWidth
            value={resetPasswordValue}
            onChange={(e) => setResetPasswordValue(e.target.value)}
            helperText="Min 8 characters"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetPasswordId(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleResetPassword}>Reset</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
