import { ReactNode } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import AccessDenied from '../../pages/AccessDenied'
import { getEffectivePermissions } from '../../constants/rolePermissions'

interface RequirePermissionProps {
  permissions: string[]
  children: ReactNode
}

export function RequirePermission({ permissions, children }: RequirePermissionProps) {
  const { user } = useAuth()

  if (!user) return null

  const userPermissions = getEffectivePermissions(user.permissions, user.roles)
  const hasPermission = permissions.some((p) => userPermissions.includes(p))
  const isSuperAdmin = user.roles?.some((r) => (typeof r === 'object' ? r.name === 'super_admin' : r === 'super_admin'))
  if (isSuperAdmin) {
    return <>{children}</>
  }
  if (!hasPermission) {
    return <AccessDenied message="You do not have permission to view this page." />
  }

  return <>{children}</>
}
