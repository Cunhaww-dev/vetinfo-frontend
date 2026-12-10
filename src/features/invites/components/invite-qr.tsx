import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

// O QR code do link do convite. A câmera do celular abre o link direto.
export const InviteQr = ({ link }: { link: string }) => {
  const [image, setImage] = useState<string>()

  useEffect(() => {
    let active = true
    QRCode.toDataURL(link, {
      width: 512,
      margin: 1,
      color: { dark: '#0d4f47', light: '#ffffff' },
    }).then((url) => active && setImage(url))
    return () => {
      active = false
    }
  }, [link])

  return (
    <div className="mx-auto size-52 rounded-2xl border bg-white p-3">
      {image && (
        <img src={image} alt="QR code do convite" className="size-full" />
      )}
    </div>
  )
}
