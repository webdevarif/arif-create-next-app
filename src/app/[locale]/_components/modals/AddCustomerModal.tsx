"use client"

import React, { useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Icons } from "@/components/common/icons"
import { useParams } from "next/navigation"
import { useCustomers } from "@/hooks/useCustomer"
import Loading from "@/components/common/loading"
import Error from "@/components/common/error"
import Success from "@/components/common/success"
import { DistrictSelect } from '@/app/[locale]/_components/forms/orderForms/select-district';

const customerFormSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().min(1, "Address is required"),
  state: z.string().min(1, "State/District is required"),
})

type CustomerFormData = z.infer<typeof customerFormSchema>

interface AddCustomerModalProps {
  trigger: React.ReactNode
  onClose?: () => void
}

export function AddCustomerModal({ trigger, onClose }: AddCustomerModalProps) {
  const [open, setOpen] = useState(false)
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [selectedDistrict, setSelectedDistrict] = useState<any>(null)
  const params = useParams()
  const storeId = params?.id ? parseInt(params.id as string) : null

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
  })

  const onSubmit = async (data: CustomerFormData) => {
    if (!storeId) {
      setErrorMessage("Store ID is missing. Please refresh the page and try again.")
      setFormState('error')
      return
    }

    setFormState('loading')
    setErrorMessage('')

    try {
      // Make API call to create customer
      const response = await fetch(`/api/stores/${storeId}/customers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw result.error || 'Failed to create customer';
      }

      if (result.success) {
        setFormState('success')
        
        // Reset form after a delay
        setTimeout(() => {
          reset()
          setSelectedDistrict(null)
          setFormState('idle')
          setOpen(false)
          onClose?.()
        }, 2000)
      } else {
        throw result.error || 'Failed to create customer';
      }
      
    } catch (error: unknown) {
      console.error('Error creating customer:', error)
      setErrorMessage(error instanceof Error ? (error as Error).message : 'Failed to create customer')
      setFormState('error')
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      reset()
      setSelectedDistrict(null)
      setFormState('idle')
      setErrorMessage('')
      onClose?.()
    }
  }

  const handleDistrictSelect = (district: any) => {
    setSelectedDistrict(district)
    if (district) {
      setValue('state', district.label || district.value)
    } else {
      setValue('state', '')
    }
  }

  // Show success state
  if (formState === 'success') {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent>
          <Success 
            title="Customer created successfully"
            message="The customer has been added to your store."
            variant="success"
            showAction={false}
          />
        </SheetContent>
      </Sheet>
    )
  }

  // Show error state
  if (formState === 'error') {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent>
          <Error 
            title="Failed to create customer"
            message={errorMessage || "An error occurred while creating the customer. Please try again."}
            variant="danger"
            showRetry={true}
            onRetry={() => setFormState('idle')}
          />
        </SheetContent>
      </Sheet>
    )
  }

  // Show loading state during form submission
  if (formState === 'loading') {
    return (
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent>
          <Loading 
            title="Creating customer..."
            message="Please wait while we add the customer to your store"
            variant="primary"
          />
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        {trigger}
      </SheetTrigger>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Add New Customer</SheetTitle>
          <SheetDescription>
            Add a new customer to your store. Fill in the required information below.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">First Name *</Label>
              <Input
                id="first_name"
                {...register("first_name")}
                placeholder="John"
              />
              {errors.first_name && (
                <p className="text-sm text-red-500">{errors.first_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                {...register("last_name")}
                placeholder="Doe"
              />
              {errors.last_name && (
                <p className="text-sm text-red-500">{errors.last_name.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              placeholder="john@example.com"
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              {...register("phone")}
              placeholder="+880 1XXX XXX XXX"
            />
            {errors.phone && (
              <p className="text-sm text-red-500">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Textarea
              id="address"
              {...register("address")}
              placeholder="Enter full address"
              rows={3}
            />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <DistrictSelect
                                store={{ id: storeId?.toString() || '', url: '', api_key: '' }}
                                onSelect={(district) => {
                                    setValue("state", district.value);
                                    // form.clearErrors("state"); // No form.clearErrors in this component
                                }}
                                value={watch("state")}
                            />
            {errors.state && (
              <p className="text-sm text-red-500">{errors.state.message}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              <Icons.plus className="mr-2 h-4 w-4" />
              Create Customer
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
} 