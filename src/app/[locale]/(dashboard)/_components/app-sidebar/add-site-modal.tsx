"use client"
import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Icons } from '@/components/icons'
import { API_ROUTES } from '@/app/[locale]/lib/routes'

interface AddSiteModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AddSiteModal({ isOpen, onClose }: AddSiteModalProps) {
  const [url, setUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setIsSubmitted(true)
    setError(null)

    try {
      const response = await fetch(API_ROUTES.STORES.REGISTER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url,
          name: new URL(url).hostname.replace('www.', ''),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle error response
        const errorMessage = data.error?.message || "Failed to register store"
        setError(errorMessage)
        setIsLoading(false)
        return
      }

      toast.success("Store registered successfully!")
      setUrl("")
      setError(null)
      setIsSubmitted(false)
      onClose()
    } catch (error) {
      // Handle network or other errors
      setError("Failed to register store. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setUrl("")
    setError(null)
    setIsSubmitted(false)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Site</DialogTitle>
          <DialogDescription>
            Enter your store URL to connect it with Fast Courier. The store name will be automatically extracted from the URL.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="url">Site URL</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  if (isSubmitted) {
                    setError(null)
                    setIsSubmitted(false)
                  }
                }}
                required
                className={error ? "border-red-500" : ""}
              />
            </div>
          </div>
          {error && (
            <Alert variant="destructive" className="w-full mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter className="flex flex-col gap-4">
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Adding..." : "Add Site"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
} 