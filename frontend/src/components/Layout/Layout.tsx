import { useState, useEffect, ReactNode } from 'react'
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Dashboard,
  People,
  CalendarToday,
  Queue,
  LocalHospital,
  Science,
  Image,
  Medication,
  Inventory,
  Receipt,
  Payment as PaymentIcon,
  Hotel,
  Business,
  Assessment,
  Settings,
  AccountCircle,
  Logout,
  Brightness4,
  Brightness7,
  Person as PersonIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getEffectivePermissions } from '../../constants/rolePermissions'
import { useTheme as useCustomTheme } from '../../contexts/ThemeContext'
import { useSnackbar } from 'notistack'
import { api } from '../../services/api'

const drawerWidth = 240

interface MenuItem {
  text: string
  icon: ReactNode
  path: string
  permission?: string
  roles?: string[]
}

const menuItems: MenuItem[] = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/' },
  { text: 'Reports', icon: <Assessment />, path: '/reports', roles: ['super_admin', 'hospital_admin', 'doctor', 'nurse', 'receptionist', 'lab_technician', 'radiology_technician', 'pharmacist', 'cashier', 'accountant'] },
  { text: 'Patient Portal', icon: <PersonIcon />, path: '/portal', permission: 'create portal account', roles: ['patient'] },
  { text: 'Patients', icon: <People />, path: '/patients', permission: 'view patients' },
  { text: 'Appointments', icon: <CalendarToday />, path: '/appointments', permission: 'view appointments' },
  { text: 'Queue', icon: <Queue />, path: '/queue', permission: 'view queue' },
  { text: 'Encounters', icon: <LocalHospital />, path: '/encounters', permission: 'view encounters' },
  { text: 'Admissions', icon: <Hotel />, path: '/admissions', permission: 'view admissions' },
  { text: 'Lab Orders', icon: <Science />, path: '/lab-orders', permission: 'view lab orders' },
  { text: 'Imaging', icon: <Image />, path: '/imaging-orders', permission: 'view imaging orders' },
  { text: 'Prescriptions', icon: <Medication />, path: '/prescriptions', permission: 'view prescriptions' },
  { text: 'Drugs', icon: <Inventory />, path: '/drugs', permission: 'view drugs' },
  { text: 'Inventory', icon: <Inventory />, path: '/inventory', permission: 'manage inventory' },
  { text: 'Invoices', icon: <Receipt />, path: '/invoices', permission: 'view invoices' },
  { text: 'Payments', icon: <PaymentIcon />, path: '/payments', permission: 'view invoices' },
  { text: 'Hospitals', icon: <Business />, path: '/hospitals', roles: ['super_admin'] },
  { text: 'Users', icon: <People />, path: '/users', roles: ['super_admin', 'hospital_admin'] },
  { text: 'Departments', icon: <Settings />, path: '/departments', roles: ['super_admin', 'hospital_admin'] },
  { text: 'Services', icon: <Settings />, path: '/services', roles: ['super_admin', 'hospital_admin'] },
  { text: 'Settings', icon: <Settings />, path: '/settings' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [notifAnchor, setNotifAnchor] = useState<null | HTMLElement>(null)
  const [notifications, setNotifications] = useState<{ id: number; data: { message?: string }; read_at: string | null }[]>([])
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()
  const { mode, toggleMode } = useCustomTheme()
  const { enqueueSnackbar } = useSnackbar()

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = async () => {
    try {
      await logout()
      enqueueSnackbar('Logged out successfully', { variant: 'success' })
      navigate('/login')
    } catch (error) {
      enqueueSnackbar('Logout failed', { variant: 'error' })
    }
    handleMenuClose()
  }

  useEffect(() => {
    api.get('/notifications').then((res) => {
      const d = res.data?.data ?? res.data
      setNotifications(Array.isArray(d) ? d : [])
    }).catch(() => {})
  }, [])

  const unreadCount = notifications.filter((n) => !n.read_at).length

  const effectivePermissions = getEffectivePermissions(user?.permissions, user?.roles)

  const filteredMenuItems = menuItems.filter((item) => {
    const hasRole = item.roles && user?.roles?.some((role) => item.roles?.includes(role.name))
    const hasPermission = item.permission && effectivePermissions.includes(item.permission)
    if (item.roles || item.permission) {
      return Boolean(hasRole || hasPermission)
    }
    return true
  })

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          HMS
        </Typography>
      </Toolbar>
      <Divider />
      <List>
        {filteredMenuItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => {
                navigate(item.path)
                if (isMobile) setMobileOpen(false)
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find((item) => item.path === location.pathname)?.text || 'Hospital Management'}
          </Typography>
          <IconButton color="inherit" onClick={toggleMode}>
            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
          <IconButton color="inherit" onClick={(e) => setNotifAnchor(e.currentTarget)}>
            <Box sx={{ position: 'relative' }}>
              <NotificationsIcon />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -2,
                    right: -2,
                    background: 'red',
                    borderRadius: 10,
                    minWidth: 18,
                    height: 18,
                    fontSize: 11,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Box>
          </IconButton>
          <Menu
            anchorEl={notifAnchor}
            open={Boolean(notifAnchor)}
            onClose={() => setNotifAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            {notifications.length === 0 ? (
              <ListItem><ListItemText primary="No notifications" /></ListItem>
            ) : (
              notifications.slice(0, 10).map((n) => (
                <MenuItem
                  key={n.id}
                  onClick={() => {
                    api.post(`/notifications/${n.id}/read`).then(() => {
                      setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)))
                    }).catch(() => {})
                  }}
                >
                  <ListItemText primary={n.data?.message ?? 'Notification'} secondary={n.read_at ? 'Read' : 'New'} />
                </MenuItem>
              ))
            )}
          </Menu>
          <IconButton color="inherit" onClick={handleMenuClick}>
            <Avatar sx={{ width: 32, height: 32 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => { navigate('/settings'); handleMenuClose(); }}>
              <AccountCircle sx={{ mr: 1 }} /> Profile
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <Logout sx={{ mr: 1 }} /> Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
