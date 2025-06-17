'use client'

import { SWRConfig } from 'swr'
import { toast } from 'sonner'

export function SWRProvider({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig
      value={{
        fetcher: async (url: string, headers?: HeadersInit) => {
          const response = await fetch(url, { headers })
          if (!response.ok) {
            throw new Error('Failed to fetch data')
          }
          return response.json()
        },
        onError: (error) => {
          console.error('SWR Error:', error)
          toast.error('Failed to fetch data')
        },
        revalidateOnFocus: false,
        revalidateOnReconnect: true,
        dedupingInterval: 2000,
      }}
    >
      {children}
    </SWRConfig>
  )
} 