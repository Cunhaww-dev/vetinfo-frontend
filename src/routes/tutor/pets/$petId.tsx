import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import {
  Camera,
  ClipboardList,
  History,
  Pencil,
  ShieldCheck,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { ChangeHistory } from '@/components/change-history'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { InviteDialog } from '@/features/invites/components/invite-dialog'
import { useCreateVetInvite } from '@/features/invites/hooks'
import { MyPetAvatar } from '@/features/my-pets/components/my-pet-avatar'
import { PetAccesses } from '@/features/my-pets/components/pet-accesses'
import { PetRecordView } from '@/features/my-pets/components/pet-record'
import { RenamePetDialog } from '@/features/my-pets/components/rename-pet-dialog'
import {
  myPetAccessesQuery,
  myPetChangesQuery,
  myPetQuery,
  myPetRecordQuery,
  useMyPet,
  useMyPetChanges,
  useMyPetRecord,
  useUploadMyPetPhoto,
} from '@/features/my-pets/hooks'
import { checkFile } from '@/lib/files'
import { formatAge } from '@/lib/format'
import { pageTitle } from '@/lib/page-title'
import { PHOTO_MAX_MB, PHOTO_TYPES } from '@/lib/photo'

const TABS = ['record', 'accesses', 'changes'] as const
type Tab = (typeof TABS)[number]
const isTab = (value: unknown): value is Tab => TABS.includes(value as Tab)

export const Route = createFileRoute('/tutor/pets/$petId')({
  validateSearch: (search): { tab?: Tab } =>
    isTab(search.tab) && search.tab !== 'record' ? { tab: search.tab } : {},
  loader: ({ context: { queryClient }, params }) =>
    Promise.all([
      queryClient.fetchQuery(myPetQuery(params.petId)),
      queryClient.fetchQuery(myPetRecordQuery(params.petId)),
      queryClient.fetchQuery(myPetAccessesQuery(params.petId)),
      queryClient.fetchQuery(myPetChangesQuery(params.petId)),
    ]),
  head: ({ loaderData }) => pageTitle(loaderData?.[0].name ?? 'Pet'),
  component: MyPetPage,
})

function MyPetPage() {
  const { petId } = Route.useParams()
  const { tab = 'record' } = Route.useSearch()
  const navigate = Route.useNavigate()
  const pet = useMyPet(petId)
  const record = useMyPetRecord(petId)
  const changes = useMyPetChanges(petId)
  const [renaming, setRenaming] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const createInvite = useCreateVetInvite()
  const queryClient = useQueryClient()
  const uploadPhoto = useUploadMyPetPhoto(petId)
  const photoInput = useRef<HTMLInputElement>(null)

  const showQr = () => {
    setQrOpen(true)
    createInvite.mutate(petId)
  }

  const sendPhoto = (file?: File) => {
    if (!file) return
    const error = checkFile(file, PHOTO_MAX_MB, PHOTO_TYPES)
    if (error) return toast.error(error)
    uploadPhoto.mutate(file, {
      onSuccess: () => toast.success('Foto salva'),
      onError: (failure) => toast.error(failure.message),
    })
  }

  return (
    <div className="animate-fade-up flex flex-col gap-5">
      <section className="from-brand-500 to-brand-700 flex flex-wrap items-center gap-4 rounded-2xl bg-linear-135 p-5 text-white md:p-6">
        <button
          type="button"
          className="group relative"
          aria-label="Trocar a foto"
          onClick={() => photoInput.current?.click()}
        >
          <MyPetAvatar pet={pet} className="size-20 ring-4 ring-white/30" />
          <span className="bg-card text-brand-600 absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full shadow">
            <Camera className="size-4" />
          </span>
        </button>
        <input
          ref={photoInput}
          type="file"
          accept={PHOTO_TYPES.join(',')}
          className="hidden"
          onChange={(event) => {
            sendPhoto(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-extrabold">{pet.name}</h1>
          <p className="text-sm text-white/85">
            {pet.species.name}, {pet.breed.name} · {formatAge(pet.birthDate)}
            {pet.microchip && ` · microchip ${pet.microchip}`}
          </p>
        </div>
        <Button
          variant="secondary"
          className="text-brand-700 bg-white hover:bg-white/90"
          onClick={() => setRenaming(true)}
        >
          <Pencil />
          Mudar o nome
        </Button>
      </section>

      <Tabs
        value={tab}
        onValueChange={(next) =>
          navigate({
            search: next === 'record' ? {} : { tab: next as Tab },
            replace: true,
            resetScroll: false,
          })
        }
        className="gap-4"
      >
        <TabsList className="bg-card shadow-card h-12 rounded-2xl px-2">
          <TabsTrigger value="record" className="h-10">
            <ClipboardList />
            Atendimentos
          </TabsTrigger>
          <TabsTrigger value="accesses" className="h-10">
            <ShieldCheck />
            Veterinários
          </TabsTrigger>
          <TabsTrigger value="changes" className="h-10">
            <History />
            Alterações
          </TabsTrigger>
        </TabsList>
        <TabsContent value="record">
          <PetRecordView record={record} />
        </TabsContent>
        <TabsContent value="accesses">
          <PetAccesses petId={petId} petName={pet.name} onGiveAccess={showQr} />
        </TabsContent>
        <TabsContent value="changes">
          <ChangeHistory changes={changes} />
        </TabsContent>
      </Tabs>

      <RenamePetDialog
        key={pet.name}
        petId={petId}
        name={pet.name}
        open={renaming}
        onOpenChange={setRenaming}
      />
      <InviteDialog
        open={qrOpen}
        onOpenChange={(open) => {
          setQrOpen(open)
          if (open) return
          createInvite.reset()
          // O vet pode ter aceitado enquanto o QR estava aberto
          queryClient.invalidateQueries({ queryKey: ['my-pets', petId] })
        }}
        title={`Acesso ao ${pet.name}`}
        description="Mostre o QR code ao veterinário, ou mande o link. Ele entra com a conta de veterinário e aceita. O código vale 30 minutos e uma vez."
        message={`Oi! Este é o acesso ao prontuário do ${pet.name} no VetInfo:`}
        invite={createInvite.data}
        isPending={createInvite.isPending}
        error={createInvite.error}
        onCreate={() => createInvite.mutate(petId)}
      />
    </div>
  )
}
