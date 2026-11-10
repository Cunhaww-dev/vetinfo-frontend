// Título da aba: "Thor | VetInfo". Uso no `head` de cada rota.
// O __root.tsx tem o <HeadContent />, que escreve o título no <head>.
export const pageTitle = (title: string) => ({
  meta: [{ title: `${title} | VetInfo` }],
})
