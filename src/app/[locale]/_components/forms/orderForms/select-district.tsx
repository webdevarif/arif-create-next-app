import { useState, useEffect } from 'react'
import CreatableSelect from 'react-select/creatable'
import { Label } from '@/components/ui/label'
import { useDistricts } from '@/app/[locale]/hooks/useStore'
import { API_ROUTES } from '@/app/[locale]/lib/routes'

interface DistrictSelectProps {
  store: { id: string; url: string; api_key: string } | null
  onSelect: (district: any) => void
  value?: any
}

export function DistrictSelect({ store, onSelect, value }: DistrictSelectProps) {
  const [selectedOption, setSelectedOption] = useState<any>(null)
  
  // Use our new hook with store ID as number
  const { districts, isLoading, error } = useDistricts(
    store?.id ? Number(store.id) : null
  )

  // Debug logging
  console.log('[DistrictSelect] Store:', store);
  console.log('[DistrictSelect] Districts:', districts);
  console.log('[DistrictSelect] Loading:', isLoading);
  console.log('[DistrictSelect] Error:', error);

  // Use districts from API or fallback
  const options = districts && districts.length > 0 ? districts : [];

  // Preload districts when store changes
  useEffect(() => {
    if (store?.id) {
      // Preload districts for better UX
      const preloadDistricts = async () => {
        try {
          const response = await fetch(API_ROUTES.DISTRICTS.BY_STORE(store.id), {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          if (response.ok) {
            console.log('[DistrictSelect] Preloaded districts successfully');
          }
        } catch (error) {
          console.log('[DistrictSelect] Preload failed:', error);
        }
      };
      
      // Only preload if we don't have districts yet
      if (districts.length === 0) {
        preloadDistricts();
      }
    }
  }, [store?.id, districts.length]);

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
        options={options}
        isLoading={isLoading}
        onChange={handleChange}
        value={selectedOption}
        isClearable
        placeholder={isLoading ? "Loading districts..." : "Select or create district..."}
        noOptionsMessage={() => isLoading ? 'Loading districts...' : 'No districts found.'}
        getOptionValue={option => option.value}
        getOptionLabel={option => option.label}
        formatCreateLabel={inputValue => `Add new district: "${inputValue}"`}
        // Performance optimizations
        isSearchable={true}
        menuPlacement="auto"
      />
    </div>
  )
}
