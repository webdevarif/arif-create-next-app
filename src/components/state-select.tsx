import { useState, useEffect } from 'react'
import CreatableSelect from 'react-select/creatable'
import { Store } from '@/types/store'
import { Label } from '@/components/ui/label'
import { useDistrictSearch } from '@/hooks/store-search'

interface StateSelectProps {
  store: Store | null
  onSelect: (district: any) => void
  value?: any
}

export function StateSelect({ store, onSelect, value }: StateSelectProps) {
  const [selectedOption, setSelectedOption] = useState<any>(null)
  const { districts, isLoading } = useDistrictSearch(store)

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
    <div className="space-y-2">
      <Label htmlFor="district" className="uppercase text-sm font-semibold tracking-widest">District</Label>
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
