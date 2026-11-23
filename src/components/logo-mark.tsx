import type { ImgHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

// A marca do VetInfo: a pata verde-água com o coração âmbar, recortada do logo
// oficial (public/brand). mono = silhueta branca, para fundo colorido, como o
// banner. A transparência vem do className (ex.: opacity-10).
interface LogoMarkProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'src'
> {
  mono?: boolean
}

export const LogoMark = ({ mono, className, ...props }: LogoMarkProps) => (
  <img
    src="/brand/vetinfo-mark.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className={cn('object-contain', mono && 'brightness-0 invert', className)}
    {...props}
  />
)
