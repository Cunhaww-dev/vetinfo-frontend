import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  activateCrmv,
  confirmUserType,
  getSession,
  registerUser,
  signIn,
  signInWithGoogle,
  signOut,
  type ConfirmTypeInput,
  type RegisterInput,
  type SignInInput,
} from './api'

// A mesma configuração serve para o hook e para o guarda da rota (_app.tsx).
export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: getSession,
  staleTime: 5 * 60_000,
})

// Só use dentro das rotas protegidas: lá a sessão já foi carregada pelo guarda.
export const useCurrentUser = () => {
  const { data } = useSuspenseQuery(sessionQuery)
  if (!data) throw new Error('useCurrentUser precisa de uma sessão ativa')
  return data
}

export const useSignIn = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (input: SignInInput) => signIn(input),
    onSuccess: async () => {
      // Apaga o "sem sessão" guardado antes do login. O guarda da rota (_app)
      // usa ensureQueryData, que devolveria o valor velho do cache.
      queryClient.removeQueries({ queryKey: ['session'] })
      await navigate({ to: '/' })
    },
  })
}

export const useRegister = () => {
  const signInMutation = useSignIn()

  return useMutation({
    mutationFn: (input: RegisterInput) => registerUser(input),
    // Depois do cadastro, já entra com o mesmo e-mail e senha
    onSuccess: (_user, input) =>
      signInMutation.mutateAsync({
        email: input.email,
        password: input.password,
      }),
  })
}

// Sai do app para o Google. Em caso de sucesso, a página nem volta aqui.
export const useGoogleSignIn = () =>
  useMutation({ mutationFn: signInWithGoogle })

export const useConfirmUserType = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (input: ConfirmTypeInput) => confirmUserType(input),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ['session'] })
      await navigate({ to: '/' })
    },
  })
}

// Compara o autor de um registro com o usuário logado. Só o autor muda
// o atendimento, a medicação, a vacina e o anexo (o back responde 403).
export const useIsMine = () => {
  const user = useCurrentUser()
  return (userId: string | undefined) => userId === user.id
}

export const useSignOut = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      // Limpa tudo: o próximo usuário não pode ver o cache do anterior
      queryClient.clear()
      await navigate({ to: '/login' })
    },
  })
}

export const useActivateCrmv = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (crmv: string) => activateCrmv(crmv),
    // Aqui o usuário está numa tela com a sessão ativa, então refetch serve
    onSuccess: () => queryClient.refetchQueries({ queryKey: ['session'] }),
  })
}
