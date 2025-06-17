import useSWR from 'swr'
import { toast } from 'sonner'
import { useEffect } from 'react'
import Select from 'react-select'

interface Store {
  id: string
  api_key: string
  url: string
}

interface Customer {
  id?: number
  username?: string
  email?: string
  first_name?: string
  last_name?: string
  display_name?: string
  name?: string
  billing: {
    address_1: string
    address_2?: string
    city: string
    state: string
    postcode: string
    country: string
    phone: string
  }
  shipping: {
    address_1: string
    address_2?: string
    city: string
    state: string
    postcode: string
    country: string
  }
  date_created?: string
  last_order_id?: number
  registered_user?: boolean
  user_id?: number | null
  roles?: string[]
}

interface Product {
  id: number
  name: string
  sku: string
  price: string
  image_url: string
}

interface District {
  value: string
  label: string
}

interface SearchResponse<T> {
  success: boolean
  data: {
    [key: string]: T[]
  }
}

// Base Store Service class
class StoreService {
  protected store: Store | null
  protected baseUrl: string

  constructor(store: Store | null) {
    this.store = store
    this.baseUrl = store?.url || ''
  }

  protected getHeaders() {
    return {
      'X-API-Key': this.store?.api_key || ''
    }
  }

  protected async fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    if (!this.store) throw new Error('Store not initialized')
    
    const url = `${this.baseUrl}/wp-json/fast-courier/v1/${endpoint}`
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers
      }
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`)
    }

    return response.json()
  }
}

// Customer Service
class CustomerService extends StoreService {
  async searchCustomers(query: string, limit: number = 10): Promise<Customer[]> {
    const cleanQuery = query.match(/^[+\d\s()-]+$/) ? query.replace(/\D/g, '') : query
    const response = await this.fetchApi<SearchResponse<Customer>>(
      `customers/search?query=${encodeURIComponent(cleanQuery)}&limit=${limit}`
    )
    return response.success ? response.data.customers : []
  }

  formatCustomerLabel(customer: Customer): string {
    return [
      customer.name,
      customer.display_name,
      customer.email,
      customer.billing?.phone
    ].filter(Boolean).join(' | ')
  }
}

// Product Service
class ProductService extends StoreService {
  async searchProducts(query: string, limit: number = 10): Promise<Product[]> {
    const response = await this.fetchApi<SearchResponse<Product>>(
      `products/search?query=${encodeURIComponent(query)}&limit=${limit}`
    )
    return response.success ? response.data.products : []
  }
}

// District Service
class DistrictService extends StoreService {
  async getDistricts(): Promise<District[]> {
    const response = await this.fetchApi<SearchResponse<District>>('districts')
    return response.success ? response.data.districts : []
  }
}

// Store Service Factory
class StoreServiceFactory {
  private static instance: StoreServiceFactory
  private services: Map<string, any> = new Map()

  private constructor() {}

  static getInstance(): StoreServiceFactory {
    if (!StoreServiceFactory.instance) {
      StoreServiceFactory.instance = new StoreServiceFactory()
    }
    return StoreServiceFactory.instance
  }

  getService<T extends StoreService>(store: Store | null, serviceClass: new (store: Store | null) => T): T {
    const key = `${store?.id}-${serviceClass.name}`
    if (!this.services.has(key)) {
      this.services.set(key, new serviceClass(store))
    }
    return this.services.get(key)
  }
}

// React Hooks
export const useStore = (storeId: string | undefined) => {
  const { data, error, isLoading } = useSWR<Store>(
    storeId ? `/api/stores/${storeId}` : null,
    async (url: string) => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`Failed to fetch store: ${response.status}`)
      return response.json()
    }
  )

  useEffect(() => {
    if (error) {
      console.error('Error fetching store:', error)
      toast.error('Failed to fetch store')
    }
  }, [error])

  return { store: data, isLoading, error }
}

export const useCustomerSearch = (store: Store | null, query: string) => {
  const customerService = StoreServiceFactory.getInstance().getService(store, CustomerService)
  
  const { data, error, isLoading } = useSWR<Customer[]>(
    store ? [store.id, 'customers', query] : null,
    () => customerService.searchCustomers(query)
  )

  useEffect(() => {
    if (error) {
      console.error('Error searching customers:', error)
      toast.error('Failed to search customers')
    }
  }, [error])

  const options = (data || []).map(customer => ({
    label: customerService.formatCustomerLabel(customer),
    value: customer
  }))

  return {
    customers: data || [],
    isLoading,
    error,
    options
  }
}

export const useProductSearch = (store: Store | null, query: string) => {
  const productService = StoreServiceFactory.getInstance().getService(store, ProductService)
  
  const { data, error, isLoading } = useSWR<Product[]>(
    store ? [store.id, 'products', query] : null,
    () => productService.searchProducts(query)
  )

  useEffect(() => {
    if (error) {
      console.error('Error searching products:', error)
      toast.error('Failed to search products')
    }
  }, [error])

  return {
    products: data || [],
    isLoading,
    error
  }
}

export const useDistrictSearch = (store: Store | null) => {
  const districtService = StoreServiceFactory.getInstance().getService(store, DistrictService)
  
  const { data, error, isLoading } = useSWR<District[]>(
    store ? [store.id, 'districts'] : null,
    () => districtService.getDistricts()
  )

  useEffect(() => {
    if (error) {
      console.error('Error fetching districts:', error)
      toast.error('Failed to fetch districts')
    }
  }, [error])

  return {
    districts: data || [],
    isLoading,
    error
  }
}

export { StoreServiceFactory, DistrictService }
export type { District }