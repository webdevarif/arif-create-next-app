import { useState, useEffect } from 'react'
import Image from 'next/image'
import CreatableSelect from 'react-select/creatable'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useProducts } from '@/app/[locale]/hooks/useProduct'

interface ProductSelectProps {
  store: { id: string; url: string; api_key: string } | null
  onSelect: (product: any) => void
  value?: any
}

export function ProductSelect({ store, onSelect, value }: ProductSelectProps) {
  const [selectedOption, setSelectedOption] = useState<any>(null)
  const [manualFields, setManualFields] = useState({ price: '', quantity: '1' })
  
  // Use our new hook with store ID as number and load initial products
  const { products, isLoading, searchQuery, setSearchQuery } = useProducts(
    store?.id ? Number(store.id) : null, 
    '',
    true // Load products on initial mount
  )

  // Reset selected option when store changes
  useEffect(() => {
    setSelectedOption(null);
    setManualFields({ price: '', quantity: '1' });
    onSelect(null);
  }, [store?.id, onSelect]);

  // On select
  const handleChange = (option: any) => {
    setSelectedOption(option)
    if (!option) {
      setManualFields({ price: '', quantity: '1' })
      onSelect(null)
      return
    }
    if (option.__isNew__) {
      setManualFields({ price: '', quantity: '1' })
      onSelect({
        name: option.label,
        price: '',
        quantity: '1'
      })
    } else {
      setManualFields({
        price: option.value.price || '',
        quantity: '1'
      })
      onSelect({
        ...option.value,
        name: option.value.name,
        price: option.value.price,
        quantity: '1'
      })
    }
  }

  // On manual field change
  const handleManualChange = (field: string, value: string) => {
    setManualFields(f => ({ ...f, [field]: value }))
    if (selectedOption) {
      onSelect({
        ...(selectedOption.__isNew__ ? { name: selectedOption.label } : selectedOption.value),
        price: field === 'price' ? value : manualFields.price,
        quantity: field === 'quantity' ? value : manualFields.quantity
      })
    }
  }

  // Calculate total
  const total =
    Number(manualFields.price) > 0 && Number(manualFields.quantity) > 0
      ? (Number(manualFields.price) * Number(manualFields.quantity)).toFixed(2)
      : ''

  const formatOptionLabel = (option: any) => {
    if (option.__isNew__) {
      return `Create new product: "${option.label}"`
    }
    return (
      <div className="flex items-center gap-2">
        {option.value?.image_url && (
          <Image
            src={option.value.image_url}
            alt={option.label}
            width={32}
            height={32}
            className="object-cover rounded"
          />
        )}
        <div>
          <div className="font-medium">{option.label}</div>
          <div className="text-sm text-gray-500">
            {option.value?.sku && <span className="mr-2">SKU: {option.value.sku}</span>}
            {option.value?.price && <span>৳{option.value.price}</span>}
          </div>
        </div>
      </div>
    )
  }

  // Format products for react-select
  const options = products.map(product => ({
    label: product.name,
    value: product
  }))

  return (
    <div className="space-y-2">
      <CreatableSelect
        inputId="product"
        options={options}
        onInputChange={setSearchQuery}
        onChange={handleChange}
        placeholder={isLoading ? "Loading products..." : "Search or create product..."}
        noOptionsMessage={() => isLoading ? 'Loading products...' : 'No products found.'}
        getOptionValue={option =>
          option.value?.id
            ? String(option.value.id)
            : option.value?.sku || option.label
        }
        getOptionLabel={option => option.label || ''}
        value={selectedOption}
        isClearable
        formatCreateLabel={inputValue => `Add new product: "${inputValue}"`}
        formatOptionLabel={formatOptionLabel}
      />

      {/* Manual fields for price and quantity */}
      <div className="flex gap-2 items-start">
        <div className="flex-1 space-y-2">
          <Label>Price</Label>
          <Input
            type="number"
            value={manualFields.price}
            onChange={e => handleManualChange('price', e.target.value)}
            placeholder="Price"
            min="0"
            step="0.01"
            required
            disabled={!selectedOption}
          />
        </div>
        <div className="flex-1 space-y-2">
          <Label>Quantity</Label>
          <Input
            type="number"
            value={manualFields.quantity}
            onChange={e => handleManualChange('quantity', e.target.value)}
            placeholder="Quantity"
            min="1"
            required
            disabled={!selectedOption}
          />
        </div>
        <div className="flex-1 text-right space-y-2">
          <Label>Total</Label>
          <div className="font-semibold mt-1">{total}</div>
        </div>
      </div>
    </div>
  )
}