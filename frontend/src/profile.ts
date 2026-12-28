import { createContext, useContext } from 'react'
import type { Item } from './api'
import type { useData } from './client'

export const ProfileContext = createContext<ReturnType<typeof useData<Item>> | null>(null)

export function useProfile() {
  const state = useContext(ProfileContext)
  if (!state) throw new Error('Profil belum terhubung ke layout.')
  return state
}

export function mapLinks(profile: Item) {
  const location = encodeURIComponent(profile.lokasi_peta || profile.alamat || profile.nama)
  return {
    link: profile.tautan_peta || `https://www.google.com/maps/search/?api=1&query=${location}`,
    embed: `https://www.google.com/maps?q=${location}&output=embed`,
  }
}
