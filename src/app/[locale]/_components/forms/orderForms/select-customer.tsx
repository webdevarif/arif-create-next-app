// Select Customer Form
import { useState, useEffect, useMemo } from 'react'
import CreatableSelect from 'react-select/creatable'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle2 } from 'lucide-react'
import { useCustomers } from '@/hooks/useCustomer'

interface CustomerSelectProps {
  store: { id: string; url: string; api_key: string } | null
  onSelect: (customer: any) => void
}

export function CustomerSelect({ store, onSelect }: CustomerSelectProps) {
  const [selectedOption, setSelectedOption] = useState<any>(null)
  const [manualFields, setManualFields] = useState({ phone: '', email: '' })
  const [saved, setSaved] = useState(false)
  
  const storeId = store?.id ? Number(store.id) : null;

  // Fetch customers from remote API
  const { customers: remoteCustomers, isLoading: isLoadingRemote, searchQuery, setSearchQuery } = useCustomers(
    storeId,
    '',
    true // Load customers on initial mount
  );

  // Fetch customers from local database
  const { customers: localCustomers, isLoading: isLoadingLocal, setSearchQuery: setLocalSearchQuery, searchQuery: localSearchQuery } = useCustomers(storeId, '', true, 1, 10, '');
  
  // Merge and deduplicate the customer lists
  const mergedCustomers = useMemo(() => {
    const customerMap = new Map();

    const allCustomers = [...(remoteCustomers || []), ...(localCustomers || [])];

    allCustomers.forEach(customer => {
      // Use email as the primary key for deduplication as it's more likely to be unique
      const key = (customer.email || '').toLowerCase();
      if (key && !customerMap.has(key)) {
        customerMap.set(key, customer);
      } else if (!key && customer.id && !customerMap.has(`id-${customer.id}`)) {
        // Fallback for customers without an email, use ID
        customerMap.set(`id-${customer.id}`, customer);
      }
    });

    return Array.from(customerMap.values());
  }, [remoteCustomers, localCustomers]);

  const isLoading = isLoadingRemote || isLoadingLocal;

  // Reset selected option when store changes
  useEffect(() => {
    setSelectedOption(null)
    setSaved(false)
    setManualFields({ phone: '', email: '' })
  }, [store?.id])

  // Format customers for react-select using the merged list
  const options = mergedCustomers.map(customer => {
    const fullName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim();
    return {
      label: [
        fullName,
        customer.billing?.phone,
        customer.email,
        customer.display_name,
      ].filter(Boolean).join(' | '),
      value: customer
    }
  });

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
    if (option?.__isNew__ || !(option.value?.billing?.phone)) {
      // New or missing phone: show fields
      setManualFields({ phone: '', email: '' })
    } else {
      // Existing with phone: save immediately
      setManualFields({ 
        phone: option.value.billing?.phone || '', 
        email: option.value.email || '' 
      })
      setSaved(true)
      onSelect({
        ...option.value,
        name: option.value.display_name,
        phone: option.value.billing?.phone,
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
      (selectedOption?.__isNew__ || !selectedOption?.value?.billing?.phone) &&
      manualFields.phone &&
      (selectedOption?.label || selectedOption?.value?.display_name)
    ) {
      setSaved(true)
      onSelect({
        ...selectedOption?.value,
        name: selectedOption?.label || selectedOption?.value?.display_name,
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
        placeholder={isLoading ? "Loading customers..." : "Search or create customer..."}
        noOptionsMessage={() => isLoading ? 'Loading customers...' : 'No customers found.'}
        getOptionValue={option =>
          option.value?.id
            ? String(option.value.id)
            : option.value?.email || option.label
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
      {((selectedOption?.__isNew__ || !selectedOption?.value?.billing?.phone) && selectedOption) && (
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