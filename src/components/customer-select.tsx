import { useState, useEffect } from 'react'
import { Store } from '@/types/store'
import CreatableSelect from 'react-select/creatable'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle2 } from 'lucide-react'
import { useCustomerSearch } from '@/hooks/store-search'

interface CustomerSelectProps {
  store: Store | null
  onSelect: (customer: any) => void
}

export function CustomerSelect({ store, onSelect }: CustomerSelectProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOption, setSelectedOption] = useState<any>(null)
  const [manualFields, setManualFields] = useState({ phone: '', email: '' })
  const [saved, setSaved] = useState(false)
  const { options, isLoading } = useCustomerSearch(store, searchQuery)

  // When an option is selected or created
  const handleChange = (option: any) => {
    if (!option) {
      setSelectedOption(null)
      setSaved(false)
      setManualFields({ phone: '', email: '' })
      return
    }
    setSelectedOption(option)
    setSaved(false)
    if (option?.__isNew__ || !(option.value?.phone || option.value?.billing?.phone)) {
      // New or missing phone: show fields
      setManualFields({ phone: '', email: '' })
    } else {
      // Existing with phone: save immediately
      setManualFields({ phone: option.value.billing?.phone || option.value.phone || '', email: option.value.email || '' })
      setSaved(true)
      onSelect({
        ...option.value,
        name: option.value.name || option.value.display_name || option.label,
        phone: option.value.billing?.phone || option.value.phone,
        email: option.value.email || ''
      })
    }
  }

  // When manual fields change
  const handleManualChange = (field: string, value: string) => {
    setManualFields(f => ({ ...f, [field]: value }))
    setSaved(false)
  }

  // Auto-save when manual fields are filled
  const trySaveManual = () => {
    if (
      (selectedOption?.__isNew__ || !(selectedOption?.value?.phone || selectedOption?.value?.billing?.phone)) &&
      manualFields.phone &&
      (selectedOption?.label || selectedOption?.value?.name || selectedOption?.value?.display_name)
    ) {
      setSaved(true)
      onSelect({
        ...selectedOption?.value,
        name: selectedOption?.label || selectedOption?.value?.name || selectedOption?.value?.display_name,
        phone: manualFields.phone,
        email: manualFields.email
      })
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="customer" className='uppercase font-semibold tracking-widest'>Customer</Label>
      <CreatableSelect
        inputId="customer"
        options={options}
        isLoading={isLoading}
        onInputChange={setSearchQuery}
        onChange={handleChange}
        placeholder="Search or create customer..."
        noOptionsMessage={() => isLoading ? 'Searching...' : 'No customers found.'}
        getOptionValue={option =>
          option.value?.id
            ? String(option.value.id)
            : option.value?.customer_email || option.value?.email || option.label
        }
        getOptionLabel={option => option.label}
        value={selectedOption}
        isClearable
        formatCreateLabel={inputValue => `Add new customer: "${inputValue}"`}
      />

      {/* Show saved indicator if customer is valid and saved */}
      {saved && (
        <div className="flex items-center text-green-600 text-sm mt-1">
          <CheckCircle2 className="w-4 h-4 mr-1" /> Customer saved
        </div>
      )}

      {/* Show manual fields if new or missing phone/name */}
      {((selectedOption?.__isNew__ || !(selectedOption?.value?.phone || selectedOption?.value?.billing?.phone)) && selectedOption) && (
        <div className="space-y-2 mt-2">
          <Input
            id="phone"
            value={manualFields.phone}
            onChange={e => {
              handleManualChange('phone', e.target.value)
            }}
            onBlur={trySaveManual}
            placeholder="Phone Number *"
            required
          />
          <Input
            id="email"
            type="email"
            value={manualFields.email}
            onChange={e => handleManualChange('email', e.target.value)}
            onBlur={trySaveManual}
            placeholder="Email (Optional)"
          />
        </div>
      )}
    </div>
  )
} 