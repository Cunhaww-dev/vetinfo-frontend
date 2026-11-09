import type { ReactNode } from 'react'

interface EmptyStateProps {
  illustration: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export const EmptyState = ({
  illustration,
  title,
  description,
  action,
}: EmptyStateProps) => (
  <div className="flex flex-col items-center px-6 py-12 text-center">
    <div className="mb-5 w-40">{illustration}</div>
    <h3 className="text-base font-bold">{title}</h3>
    <p className="text-muted-foreground mt-1 max-w-sm text-sm">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
)
