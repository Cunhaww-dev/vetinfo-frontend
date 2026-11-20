import { Download } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

interface ShareQrCodeProps {
  link: string
  code: string
}

// O QR Code do link. O tutor aponta a câmera do celular no balcão e abre o
// prontuário, sem digitar nada. A imagem também pode ir impressa.
export const ShareQrCode = ({ link, code }: ShareQrCodeProps) => {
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
    <div className="flex flex-col items-center gap-2">
      <div className="size-36 rounded-2xl bg-white p-2.5 shadow-lg">
        {image && (
          <img
            src={image}
            alt="QR Code do link do prontuário"
            className="size-full"
          />
        )}
      </div>
      {image && (
        <a
          href={image}
          download={`vetinfo-${code}.png`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-white/85 hover:text-white"
        >
          <Download className="size-3.5" />
          Baixar QR Code
        </a>
      )}
    </div>
  )
}
