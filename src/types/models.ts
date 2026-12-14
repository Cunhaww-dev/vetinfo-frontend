import type { components } from '@/types/api'

// Nomes curtos para os tipos gerados do OpenAPI (src/types/api.d.ts).
// Para atualizar: suba o backend e rode `pnpm api:types`.
type Schemas = components['schemas']

export type User = Schemas['User']
export type UserType = User['type']
export type Species = Schemas['Species']
export type Breed = Schemas['Breed']
export type Guardian = Schemas['Guardian']
export type Address = Schemas['Address']
export type Patient = Schemas['Patient']
export type Visit = Schemas['Visit']
export type VitalSigns = Schemas['VitalSigns']
export type Soap = Schemas['Soap']
export type LatestVitalSigns = Schemas['LatestVitalSigns']
export type RecentPatient = Schemas['RecentPatient']
export type VisitSummary = Schemas['VisitSummary']
export type VisitPage = Schemas['VisitPage']
export type Medication = Schemas['Medication']
export type Vaccine = Schemas['Vaccine']
export type DueVaccine = Schemas['DueVaccine']
export type Notification = Schemas['Notification']
export type AttachmentType = Schemas['AttachmentType']
export type Attachment = Schemas['Attachment']
export type GuardianConsent = Schemas['GuardianConsent']
export type Share = Schemas['Share']
export type ShareType = Share['type']
export type ShareStatus = Share['status']
export type SharedRecord = Schemas['SharedRecord']
export type PatientChange = Schemas['PatientChange']
export type CreatedInvite = Schemas['CreatedInvite']
export type InviteKind = CreatedInvite['kind']
export type MyPet = Schemas['MyPet']
export type PetAccess = Schemas['PetAccess']
export type PetRecord = Schemas['PetRecord']
export type AccessRequest = Schemas['AccessRequest']
export type ReceivedAccessRequest = Schemas['ReceivedAccessRequest']
export type PetVisitSummary = PetRecord['visits'][number]

// Montados no front a partir das rotas do catálogo (features/catalog).
// Ficam aqui porque mais de uma feature usa.
export interface SpeciesWithBreeds extends Species {
  breeds: Breed[]
}

export interface Catalog {
  species: SpeciesWithBreeds[]
}
