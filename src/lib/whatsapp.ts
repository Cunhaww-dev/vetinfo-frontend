import { onlyDigits } from '@/lib/format'

// Link do WhatsApp com a mensagem pronta. O telefone do tutor é brasileiro
// (DDD + número), então ganha o 55 na frente. O app abre no celular, e o
// WhatsApp Web abre no computador.
export const whatsappLink = (phone: string, message: string) =>
  `https://wa.me/55${onlyDigits(phone)}?text=${encodeURIComponent(message)}`

// Só o primeiro nome deixa a mensagem mais próxima
export const firstName = (name: string) => name.trim().split(/\s+/)[0]
