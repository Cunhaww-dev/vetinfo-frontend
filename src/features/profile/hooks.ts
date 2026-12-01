import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import {
  changePassword,
  changeProfilePhoto,
  getProfile,
  listLoginMethods,
  setPassword,
  updateProfile,
  type PasswordInput,
  type ProfileInput,
} from './api'

// O perfil completo (com foto, clínica, cidade). A sessão só tem o básico.
export const profileQuery = queryOptions({
  queryKey: ['profile'],
  queryFn: getProfile,
  staleTime: 5 * 60_000,
})

export const useProfile = () => useSuspenseQuery(profileQuery).data

// O nome também aparece na sessão (header, saudação da home): atualiza os 2
const useRefreshUser = () => {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['profile'] }),
      queryClient.invalidateQueries({ queryKey: ['session'] }),
    ])
}

export const useUpdateProfile = () => {
  const refresh = useRefreshUser()
  return useMutation({
    mutationFn: (input: ProfileInput) => updateProfile(input),
    onSuccess: refresh,
  })
}

export const useChangeProfilePhoto = () => {
  const refresh = useRefreshUser()
  return useMutation({
    mutationFn: (file: File | null) => changeProfilePhoto(file),
    onSuccess: refresh,
  })
}

// Como a pessoa pode entrar: ['google'], ['credential'] ou os dois
export const loginMethodsQuery = queryOptions({
  queryKey: ['login-methods'],
  queryFn: listLoginMethods,
})

export const useLoginMethods = () => useSuspenseQuery(loginMethodsQuery).data

export const useSetPassword = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (newPassword: string) => setPassword(newPassword),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['login-methods'] }),
  })
}

export const useChangePassword = () =>
  useMutation({
    mutationFn: (input: PasswordInput) => changePassword(input),
  })
