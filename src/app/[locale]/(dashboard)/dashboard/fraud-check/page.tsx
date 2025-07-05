import React from 'react'
import { FraudCheckForm } from '@/app/[locale]/_components/forms/courierForms/fraudCheckForms'
import { auth } from '@/lib/auth'
import { StoreService } from '@/services/main'

interface FraudCheckPageProps {
  searchParams: { store?: string }
}

const FraudCheckPage = async ({ searchParams }: FraudCheckPageProps) => {
  const session = await auth()

  const userId = parseInt(session?.user?.id || '0')
  const storeId = searchParams.store ? parseInt(searchParams.store) : null

  // If no store is selected, get the first store for the user
  let selectedStoreId = storeId
  if (!selectedStoreId) {
    const stores = await StoreService.getStoresByOwner(userId)
    if (stores.length > 0) {
      selectedStoreId = stores[0].id || null
    }
  }

  if (!selectedStoreId) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Store Found</h1>
          <p className="text-gray-600">
            You need to have at least one store to use the fraud check feature.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6">
      <FraudCheckForm storeId={selectedStoreId} />
    </div>
  )
}

export default FraudCheckPage