import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, MapPin, Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { DatePicker } from '@/components/date-picker'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { emptyToNull, onlyDigits, todayIso } from '@/lib/format'
import { maskCpf, maskPhone, maskZipCode, withMask } from '@/lib/masks'
import { hasValidDdd } from '@/lib/phone'
import { STATES } from '@/lib/states'
import type { Guardian } from '@/types/models'
import type { AddressInput, UpdateGuardianInput } from '../api'
import { isValidCpf } from '../cpf'

const ADDRESS_FIELDS = [
  'zipCode',
  'street',
  'number',
  'district',
  'city',
  'state',
] as const

// Os campos do endereço são texto livre. Só ficam obrigatórios quando o
// endereço está aberto (hasAddress). A UF e o CEP também são checados na API.
const guardianSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe o nome completo.'),
    phone: z
      .string()
      .refine(
        (value) => [10, 11].includes(onlyDigits(value).length),
        'Informe o DDD e o número, por exemplo (21) 99999-0000.',
      )
      .refine(
        (value) => hasValidDdd(onlyDigits(value)),
        'Esse DDD não existe. Confira o número.',
      ),
    email: z.email('Informe um e-mail válido.'),
    // Opcional: vazio passa, preenchido precisa ser um CPF válido
    cpf: z
      .string()
      .refine(
        (value) => !value.trim() || isValidCpf(value),
        'CPF inválido. Confira os números.',
      ),
    // O input de data devolve "AAAA-MM-DD", e esse texto compara como data
    birthDate: z
      .string()
      .min(1, 'Informe a data de nascimento.')
      .refine(
        (value) => value <= todayIso(),
        'A data não pode estar no futuro.',
      ),
    hasAddress: z.boolean(),
    zipCode: z.string(),
    street: z.string(),
    number: z.string(),
    complement: z.string(),
    district: z.string(),
    city: z.string(),
    state: z.string(),
  })
  .superRefine((values, ctx) => {
    if (!values.hasAddress) return
    for (const field of ADDRESS_FIELDS) {
      if (!values[field].trim())
        ctx.addIssue({ code: 'custom', path: [field], message: 'Obrigatório.' })
    }
    if (values.zipCode.trim() && onlyDigits(values.zipCode).length !== 8)
      ctx.addIssue({
        code: 'custom',
        path: ['zipCode'],
        message: 'O CEP tem 8 números.',
      })
  })

type GuardianValues = z.infer<typeof guardianSchema>

export interface GuardianFormResult {
  contact: UpdateGuardianInput
  address: AddressInput | null
}

interface GuardianFormProps {
  guardian?: Guardian
  submitLabel: string
  isPending: boolean
  error: Error | null
  onSubmit: (result: GuardianFormResult) => void
  onCancel: () => void
}

const toFormValues = (guardian?: Guardian): GuardianValues => ({
  name: guardian?.name ?? '',
  phone: guardian ? maskPhone(guardian.phone) : '',
  email: guardian?.email ?? '',
  cpf: guardian?.cpf ? maskCpf(guardian.cpf) : '',
  birthDate: guardian?.birthDate.slice(0, 10) ?? '',
  hasAddress: !!guardian?.address,
  zipCode: guardian?.address ? maskZipCode(guardian.address.zipCode) : '',
  street: guardian?.address?.street ?? '',
  number: guardian?.address?.number ?? '',
  complement: guardian?.address?.complement ?? '',
  district: guardian?.address?.district ?? '',
  city: guardian?.address?.city ?? '',
  state: guardian?.address?.state ?? '',
})

const toResult = (values: GuardianValues): GuardianFormResult => ({
  contact: {
    name: values.name.trim(),
    phone: onlyDigits(values.phone),
    email: values.email.trim(),
    cpf: emptyToNull(onlyDigits(values.cpf)),
    birthDate: values.birthDate,
  },
  address: values.hasAddress
    ? {
        zipCode: onlyDigits(values.zipCode),
        street: values.street.trim(),
        number: values.number.trim(),
        complement: emptyToNull(values.complement),
        district: values.district.trim(),
        city: values.city.trim(),
        state: values.state,
      }
    : null,
})

const sectionClass = 'bg-card shadow-card rounded-2xl p-5 md:p-6'

export const GuardianForm = ({
  guardian,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onCancel,
}: GuardianFormProps) => {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GuardianValues>({
    resolver: zodResolver(guardianSchema),
    defaultValues: toFormValues(guardian),
  })
  const hasAddress = watch('hasAddress')
  // A API troca o endereço, mas não apaga. Quem já tem endereço não pode remover.
  const canRemoveAddress = !guardian?.address

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(toResult(values)))}
      className="flex flex-col gap-5"
      noValidate
    >
      <section className={sectionClass}>
        <h2 className="mb-4 text-base font-bold">Dados do tutor</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <FormField
              label="Nome completo"
              htmlFor="name"
              required
              error={errors.name?.message}
            >
              <Input
                id="name"
                autoComplete="off"
                aria-invalid={!!errors.name}
                {...register('name')}
              />
            </FormField>
          </div>
          <FormField
            label="Telefone"
            htmlFor="phone"
            required
            error={errors.phone?.message}
          >
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              placeholder="(21) 99999-0000"
              aria-invalid={!!errors.phone}
              {...withMask(register('phone'), maskPhone)}
            />
          </FormField>
          <FormField
            label="E-mail"
            htmlFor="email"
            required
            error={errors.email?.message}
          >
            <Input
              id="email"
              type="email"
              placeholder="tutor@email.com"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </FormField>
          <FormField
            label="Data de nascimento"
            htmlFor="birthDate"
            required
            error={errors.birthDate?.message}
          >
            <Controller
              control={control}
              name="birthDate"
              render={({ field }) => (
                <DatePicker
                  id="birthDate"
                  value={field.value}
                  onChange={field.onChange}
                  invalid={!!errors.birthDate}
                />
              )}
            />
          </FormField>
          <FormField
            label="CPF"
            htmlFor="cpf"
            error={errors.cpf?.message}
            hint="Opcional."
          >
            <Input
              id="cpf"
              inputMode="numeric"
              placeholder="000.000.000-00"
              aria-invalid={!!errors.cpf}
              {...withMask(register('cpf'), maskCpf)}
            />
          </FormField>
        </div>
      </section>

      <section className={sectionClass}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">Endereço</h2>
          {hasAddress && canRemoveAddress && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setValue('hasAddress', false)}
            >
              <X />
              Remover
            </Button>
          )}
        </div>

        {!hasAddress && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground flex items-center gap-2">
              <MapPin className="size-4" />
              Opcional. Você pode adicionar depois.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setValue('hasAddress', true)}
            >
              <Plus />
              Adicionar endereço
            </Button>
          </div>
        )}

        <AnimatePresence initial={false}>
          {hasAddress && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="mt-4 grid gap-4 md:grid-cols-6"
            >
              <div className="md:col-span-2">
                <FormField
                  label="CEP"
                  htmlFor="zipCode"
                  required
                  error={errors.zipCode?.message}
                >
                  <Input
                    id="zipCode"
                    inputMode="numeric"
                    placeholder="20010-000"
                    aria-invalid={!!errors.zipCode}
                    {...withMask(register('zipCode'), maskZipCode)}
                  />
                </FormField>
              </div>
              <div className="md:col-span-4">
                <FormField
                  label="Rua"
                  htmlFor="street"
                  required
                  error={errors.street?.message}
                >
                  <Input
                    id="street"
                    aria-invalid={!!errors.street}
                    {...register('street')}
                  />
                </FormField>
              </div>
              <div className="md:col-span-2">
                <FormField
                  label="Número"
                  htmlFor="number"
                  required
                  error={errors.number?.message}
                >
                  <Input
                    id="number"
                    aria-invalid={!!errors.number}
                    {...register('number')}
                  />
                </FormField>
              </div>
              <div className="md:col-span-4">
                <FormField label="Complemento" htmlFor="complement">
                  <Input
                    id="complement"
                    placeholder="Apto, bloco, casa"
                    {...register('complement')}
                  />
                </FormField>
              </div>
              <div className="md:col-span-2">
                <FormField
                  label="Bairro"
                  htmlFor="district"
                  required
                  error={errors.district?.message}
                >
                  <Input
                    id="district"
                    aria-invalid={!!errors.district}
                    {...register('district')}
                  />
                </FormField>
              </div>
              <div className="md:col-span-3">
                <FormField
                  label="Cidade"
                  htmlFor="city"
                  required
                  error={errors.city?.message}
                >
                  <Input
                    id="city"
                    aria-invalid={!!errors.city}
                    {...register('city')}
                  />
                </FormField>
              </div>
              <div className="md:col-span-1">
                <FormField
                  label="UF"
                  htmlFor="state"
                  required
                  error={errors.state?.message}
                >
                  <Controller
                    control={control}
                    name="state"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger
                          id="state"
                          className="w-full"
                          aria-invalid={!!errors.state}
                        >
                          <SelectValue placeholder="UF" />
                        </SelectTrigger>
                        <SelectContent>
                          {STATES.map((state) => (
                            <SelectItem key={state} value={state}>
                              {state}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </FormField>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {error && (
        <p
          className="bg-error-light text-error rounded-lg px-3.5 py-2.5 text-[13px]"
          role="alert"
        >
          {error.message}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
