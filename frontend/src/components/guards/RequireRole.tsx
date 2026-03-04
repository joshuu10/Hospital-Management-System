import { ReactNode } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import AccessDenied from '../../pages/AccessDenied'

interface RequireRoleProps {
  roles: string[]
  children: ReactNode
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const { user } = useAuth()

  if (!user) return null

  const roleNames = user.roles?.map((r) => (typeof r === 'string' ? r : r.name)) ?? []
  const hasRole = roles.some((role) => roleNames.includes(role))
  if (user.roles?.some((r) => (typeof r === 'object' && r.name === 'super_admin'))) {
    return <>{children}</>
  }
  if (!hasRole) {
    return <AccessDenied message="You do not have the required role to view this page." />
  }

  return <>{children}</>
}
