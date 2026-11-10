import { Link } from '@tanstack/react-router'
import { Fragment } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { useCrumbs } from './use-breadcrumb'

export const HeaderBreadcrumb = () => {
  const items = useCrumbs()

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          // No celular só cabem os 2 últimos passos
          const hideOnMobile =
            index < items.length - 2 && 'hidden md:inline-flex'
          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 && (
                // No celular, só o separador entre os 2 últimos aparece
                <BreadcrumbSeparator
                  className={
                    index < items.length - 1
                      ? 'hidden md:inline-flex'
                      : undefined
                  }
                />
              )}
              <BreadcrumbItem className={hideOnMobile || 'min-w-0'}>
                {isLast || !item.to ? (
                  <BreadcrumbPage className="truncate font-semibold">
                    {item.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link
                      to={item.to}
                      params={item.params}
                      className="truncate"
                    >
                      {item.label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
