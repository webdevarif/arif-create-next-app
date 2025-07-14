"use client"

import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Icons } from "@/components/icons"
import Loading from "@/components/common/loading"
import Error from "@/components/common/error"
import Success from "@/components/common/success"
import { AddBlacklistSchemaType } from '@/app/[locale]/types';

const blacklistFormSchema = z.object({
  phone: z.string().min(1, "Phone number is required"),
  name: z.string().optional(),
  reason: z.string().optional(),
  notes: z.string().optional(),
})

type BlacklistFormData = z.infer<typeof blacklistFormSchema>

interface AddBlacklistModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBlacklistAdded?: () => void;
  storeId?: number;
}

export function AddBlacklistModal({ open, onOpenChange, onBlacklistAdded, storeId }: AddBlacklistModalProps) {
  const [formState, setFormState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlacklistFormData>({
    resolver: zodResolver(blacklistFormSchema),
  })

  const onSubmit = async (data: BlacklistFormData) => {
    if (!storeId) {
      setErrorMessage("Store ID is missing. Please refresh the page and try again.")
      setFormState('error')
      return
    }

    setFormState('loading')
    setErrorMessage('')

    try {
      // Make API call to add to blacklist
      const response = await fetch(`/api/stores/${storeId}/blacklist`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw result.error || 'Failed to add to blacklist';
      }

      if (result.success) {
        setFormState('success')
        
        // Reset form after a delay
        setTimeout(() => {
          reset()
          setFormState('idle')
          onOpenChange(false)
          onBlacklistAdded?.()
        }, 2000)
      } else {
        throw result.error || 'Failed to add to blacklist';
      }
      
    } catch (error: unknown) {
      console.error('Error adding to blacklist:', error)
      setErrorMessage(error instanceof Error ? (error as Error).message : 'Failed to add to blacklist')
      setFormState('error')
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen)
    if (!newOpen) {
      reset()
      setFormState('idle')
      setErrorMessage('')
    }
  }

  // Show success state
  if (formState === 'success') {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <Success 
            title="Added to blacklist successfully"
            message="The entry has been added to your blacklist."
            variant="success"
            showAction={false}
          />
        </DialogContent>
      </Dialog>
    )
  }

  // Show error state
  if (formState === 'error') {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <Error 
            title="Failed to add to blacklist"
            message={errorMessage || "An error occurred while adding to blacklist. Please try again."}
            variant="danger"
            showRetry={true}
            onRetry={() => setFormState('idle')}
          />
        </DialogContent>
      </Dialog>
    )
  }

  // Show loading state during form submission
  if (formState === 'loading') {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <Loading 
            title="Adding to blacklist..."
            message="Please wait while we add the entry to your blacklist"
            variant="primary"
          />
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add to Blacklist</DialogTitle>
          <DialogDescription>
            Add a new entry to your blacklist. Fill in the required information below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-6">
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
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="John Doe (optional)"
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Input
              id="reason"
              {...register("reason")}
              placeholder="Why is this person blocked? (optional)"
            />
            {errors.reason && (
              <p className="text-sm text-red-500">{errors.reason.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register("notes")}
              placeholder="Additional notes (optional)"
              rows={3}
            />
            {errors.notes && (
              <p className="text-sm text-red-500">{errors.notes.message}</p>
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
              Add to Blacklist
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
} 