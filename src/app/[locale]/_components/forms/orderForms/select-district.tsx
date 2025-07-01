import { useState, useEffect } from 'react'
import CreatableSelect from 'react-select/creatable'
import { Label } from '@/components/ui/label'
import { useDistricts } from '@/hooks/useStore'

interface DistrictSelectProps {
  store: { id: string; url: string; api_key: string } | null
  onSelect: (district: any) => void
  value?: any
}

export function DistrictSelect({ store, onSelect, value }: DistrictSelectProps) {
  const [selectedOption, setSelectedOption] = useState<any>(null)
  
  // Use our new hook with store ID as number
  const { districts, isLoading } = useDistricts(
    store?.id ? Number(store.id) : null
  )

  // Set value from prop
  useEffect(() => {
    if (!value) {
      setSelectedOption(null)
      return
    }
    if (value.__isNew__) {
      setSelectedOption(value)
    } else {
      setSelectedOption({
        label: value.label || value,
        value: value.value || value
      })
    }
  }, [value])

  // Handle select or create
  const handleChange = (option: any) => {
    setSelectedOption(option)
    if (!option) {
      onSelect(null)
      return
    }
    if (option.__isNew__) {
      onSelect({ label: option.label, value: option.label, __isNew__: true })
    } else {
      onSelect(option)
    }
  }

  return (
    <div className="space-y-2 text-black">
      <Label htmlFor="district" className="text-sm font-semibold text-white">District</Label>
      <CreatableSelect
        inputId="district"
        options={districts}
        isLoading={isLoading}
        onChange={handleChange}
        value={selectedOption}
        isClearable
        placeholder="Select or create district..."
        noOptionsMessage={() => isLoading ? 'Loading...' : 'No districts found.'}
        getOptionValue={option => option.value}
        getOptionLabel={option => option.label}
        formatCreateLabel={inputValue => `Add new district: "${inputValue}"`}
      />
    </div>
  )
}
