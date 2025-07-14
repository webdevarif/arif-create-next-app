// Select Customer Form
import { useState, useEffect, useMemo } from 'react'
import CreatableSelect from 'react-select/creatable'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Icons } from '@/components/icons'
import { useCustomers } from '@/app/[locale]/hooks/useCustomer'
import { toast } from 'sonner'

interface CustomerSelectProps {
  store: { id: string; url: string; api_key: string } | null
  onSelect: (customer: any) => void
  selectedCustomer?: any
}

export function CustomerSelect({ store, onSelect, selectedCustomer }: CustomerSelectProps) {
  const [selectedOption, setSelectedOption] = useState<any>(null)
  const [manualFields, setManualFields] = useState({ phone: '', email: '' })
  const [saved, setSaved] = useState(false)
  const [isNewCustomer, setIsNewCustomer] = useState(false)
  const [phoneExists, setPhoneExists] = useState(false)
  const [existingCustomer, setExistingCustomer] = useState<any>(null)
  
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
      // Use phone as the primary key for deduplication since it's unique per store
      const key = customer.phone?.toLowerCase();
      if (key && !customerMap.has(key)) {
        customerMap.set(key, customer);
      } else if (!key && customer.id && !customerMap.has(`id-${customer.id}`)) {
        // Fallback for customers without a phone, use ID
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
    setIsNewCustomer(false)
    setPhoneExists(false)
    setExistingCustomer(null)
  }, [store?.id])

  // Check if phone number exists
  const checkPhoneExists = (phone: string) => {
    const normalizedPhone = phone.replace(/\s+/g, '').toLowerCase();
    const existing = mergedCustomers.find(customer => 
      (customer.phone || customer.billing?.phone || '').replace(/\s+/g, '').toLowerCase() === normalizedPhone
    );
    
    if (existing) {
      setPhoneExists(true);
      setExistingCustomer(existing);
      return existing;
    } else {
      setPhoneExists(false);
      setExistingCustomer(null);
      return null;
    }
  };

  // Format customers for react-select using the merged list
  const options = mergedCustomers.map(customer => {
    const name = customer.name || '';
    const phone = customer.phone || customer.billing?.phone || '';
    const email = customer.email || '';
    return {
      label: [
        name,
        phone,
        email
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
      setIsNewCustomer(false)
      setPhoneExists(false)
      setExistingCustomer(null)
      onSelect(null)
      return
    }

    setSelectedOption(option)
    
    if (option?.__isNew__) {
      // New customer being created
      setIsNewCustomer(true)
      setSaved(false)
      setManualFields({ phone: '', email: '' })
      setPhoneExists(false)
      setExistingCustomer(null)
      onSelect({
        isNew: true,
        name: option.label,
        phone: '',
        email: '',
        address: '',
        district: ''
      })
    } else {
      // Existing customer selected
      setIsNewCustomer(false)
      setSaved(true)
      setPhoneExists(false)
      setExistingCustomer(null)
      const customer = option.value;
      
      console.log('[CustomerSelect] Existing customer selected:', customer);
      
      // Extract customer data
      const customerData = {
        isNew: false,
        customerId: customer.id,
        name: `${customer.name || ''}`.trim(),
        phone: customer.phone || customer.billing?.phone || '',
        email: customer.email || '',
        address: customer.billing_address || '',
        district: customer.billing_state || ''
      }
      
      console.log('[CustomerSelect] Customer data being sent to form:', customerData);
      
      setManualFields({ 
        phone: customerData.phone, 
        email: customerData.email 
      })
      
      onSelect(customerData)
    }
  }

  // When manual fields change for new customer
  const handleManualChange = (field: string, value: string) => {
    setManualFields(f => ({ ...f, [field]: value }))
    
    if (field === 'phone' && value.trim()) {
      // Check if phone number exists
      const existing = checkPhoneExists(value);
      if (existing) {
        toast.error(`Phone number already exists! Customer: ${existing.name}`);
      }
    }
    
    if (isNewCustomer && selectedOption) {
      // Update the customer data for new customer
      onSelect({
        isNew: true,
        name: selectedOption.label,
        phone: field === 'phone' ? value : manualFields.phone,
        email: field === 'email' ? value : manualFields.email,
        address: '',
        district: ''
      })
    }
  }

  // Handle existing customer selection when phone exists
  const handleUseExistingCustomer = () => {
    if (existingCustomer) {
      const customerData = {
        isNew: false,
        customerId: existingCustomer.id,
        name: `${existingCustomer.name || ''}`.trim(),
        phone: existingCustomer.phone || existingCustomer.billing?.phone || '',
        email: existingCustomer.email || '',
        address: existingCustomer.billing_address || '',
        district: existingCustomer.billing_state || ''
      }
      
      setSelectedOption({
        label: customerData.name,
        value: existingCustomer
      });
      setIsNewCustomer(false);
      setSaved(true);
      setPhoneExists(false);
      setExistingCustomer(null);
      setManualFields({ 
        phone: customerData.phone, 
        email: customerData.email 
      });
      
      onSelect(customerData);
      toast.success(`Switched to existing customer: ${customerData.name}`);
    }
  };

  return (
    <div className="space-y-2 text-gray-900">
      <Label htmlFor="customer" className='uppercase text-white font-semibold tracking-widest'>Customer</Label>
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
            : option.value?.phone || option.value?.email || option.label
        }
        getOptionLabel={option => option.label}
        value={selectedOption}
        isClearable
        formatCreateLabel={inputValue => `Add new customer: "${inputValue}"`}
      />

      {/* Show saved indicator if customer is valid and saved */}
      {saved && !isNewCustomer && (
        <div className="flex items-center text-green-600 text-sm mt-1">
          <Icons.checkCircle className="w-4 h-4 mr-1" /> Customer selected from database
        </div>
      )}

      {/* Show phone exists alert */}
      {phoneExists && existingCustomer && (
        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <div className="flex items-start">
            <Icons.exclamationCircle className="w-4 h-4 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-yellow-800">
                Phone number already exists for customer: <strong>{existingCustomer.name}</strong>
              </p>
              <button
                onClick={handleUseExistingCustomer}
                className="mt-2 text-sm text-yellow-700 underline hover:text-yellow-800"
              >
                Use existing customer instead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Show manual fields for new customer */}
      {isNewCustomer && selectedOption && (
        <div className="space-y-2 mt-2">
          <Input
            id="phone"
            value={manualFields.phone}
            onChange={e => handleManualChange('phone', e.target.value)}
            placeholder="Phone Number *"
            required
            className="w-full text-black bg-white"
          />
          <Input
            id="email"
            type="email"
            value={manualFields.email}
            onChange={e => handleManualChange('email', e.target.value)}
            placeholder="Email (Optional)"
            className="w-full text-black bg-white"
          />
          <div className="text-blue-600 text-sm">
            New customer will be created when order is placed
          </div>
        </div>
      )}
    </div>
  )
} 