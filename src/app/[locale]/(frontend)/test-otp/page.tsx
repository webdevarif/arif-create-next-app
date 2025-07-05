"use client"

import React, { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle, XCircle, Phone, Key, ArrowLeft, Check, RefreshCw } from "lucide-react"
import { API_ROUTES } from '@/lib/routes'

interface PhoneVerificationForm {
  phone: string
  otp: string[]
}

const TestOTPPage = () => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [otpStatus, setOtpStatus] = useState<{ canSend: boolean; timeRemaining: number } | null>(null)
  const [phoneNumber, setPhoneNumber] = useState("")
  const [countdown, setCountdown] = useState(0)

  const form = useForm<PhoneVerificationForm>({
    defaultValues: {
      phone: "",
      otp: ["", "", "", "", "", ""]
    }
  })

  // Countdown timer for resend button
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  // Format phone number for display
  const formatPhoneForDisplay = (phone: string) => {
    const cleaned = phone.replace(/[^\d+]/g, '')
    if (cleaned.startsWith('+880')) {
      return cleaned
    }
    if (cleaned.startsWith('880')) {
      return '+' + cleaned
    }
    if (cleaned.startsWith('0')) {
      return '+880' + cleaned.substring(1)
    }
    if (cleaned.length === 11 && !cleaned.startsWith('0')) {
      return '+880' + cleaned
    }
    return phone
  }

  const onSendOTP = async (data: PhoneVerificationForm) => {
    setIsLoading(true)
    setMessage(null)
    
    try {
      const response = await fetch(API_ROUTES.OTP.SEND(1), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'fsc_103b43e5c1574da18f4aedd85010edbe' // Store API Key (not BulkSMS API key)
        },
        body: JSON.stringify({
          phone: data.phone,
          purpose: "verification"
        }),
      })

      const result = await response.json()

      if (result.success) {
        setMessage({ type: 'success', text: `OTP sent to ${formatPhoneForDisplay(data.phone)}` })
        setPhoneNumber(data.phone)
        setStep('otp')
        setCountdown(10) // Start countdown for resend
        // Check OTP status for rate limiting
        checkOTPStatus(data.phone, "verification")
      } else {
        setMessage({ type: 'error', text: result.message || result.error || 'Failed to send OTP' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error occurred. Please check your connection.' })
    } finally {
      setIsLoading(false)
    }
  }

  const onVerifyOTP = async (data: PhoneVerificationForm) => {
    setIsLoading(true)
    setMessage(null)
    
    const otpCode = data.otp.join('')
    
    // Validate OTP length
    if (otpCode.length !== 6) {
      setMessage({ type: 'error', text: 'Please enter a complete 6-digit code' })
      setIsLoading(false)
      return
    }
    
    try {
      const response = await fetch(API_ROUTES.OTP.VERIFY(1), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'fsc_103b43e5c1574da18f4aedd85010edbe' // Replace with actual API key for testing
        },
        body: JSON.stringify({
          phone: data.phone,
          code: otpCode,
          purpose: "verification"
        }),
      })

      const result = await response.json()

      if (result.success) {
        setMessage({ type: 'success', text: "Phone number verified successfully! 🎉" })
        // Reset form after successful verification
        setTimeout(() => {
          form.reset()
          setStep('phone')
          setMessage(null)
          setPhoneNumber("")
          setCountdown(0)
        }, 3000)
      } else {
        setMessage({ type: 'error', text: result.message || result.error || 'Failed to verify OTP' })
        // Clear OTP fields on error
        form.setValue('otp', ["", "", "", "", "", ""])
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error occurred. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  const checkOTPStatus = async (phone: string, purpose: string) => {
    try {
      const response = await fetch(API_ROUTES.OTP.STATUS(1), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'test-api-key-123' // Test API key (bypass for development)
        },
        body: JSON.stringify({ phone, purpose }),
      })

      const result = await response.json()
      if (result.success) {
        setOtpStatus(result.data)
      }
    } catch (error) {
      console.error('Error checking OTP status:', error)
    }
  }

  const handleBackToPhone = () => {
    setStep('phone')
    setMessage(null)
    form.setValue('otp', ["", "", "", "", "", ""])
    setCountdown(0)
  }

  const handleResendOTP = () => {
    const phone = form.getValues('phone')
    
    if (phone && countdown === 0) {
      onSendOTP({ phone, otp: ["", "", "", "", "", ""] })
    }
  }

  const handleOTPChange = (index: number, value: string) => {
    // Only allow digits
    if (!/^\d*$/.test(value)) return
    
    const newOtp = [...form.getValues('otp')]
    newOtp[index] = value
    form.setValue('otp', newOtp)
    
    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.querySelector(`input[data-otp-index="${index + 1}"]`) as HTMLInputElement
      if (nextInput) nextInput.focus()
    }
    
    // Auto-submit if all digits are entered
    if (value && index === 5) {
      const fullOtp = newOtp.join('')
      if (fullOtp.length === 6) {
        setTimeout(() => {
          form.handleSubmit(onVerifyOTP)()
        }, 100)
      }
    }
  }

  const handleOTPKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !e.currentTarget.value && index > 0) {
      const prevInput = document.querySelector(`input[data-otp-index="${index - 1}"]`) as HTMLInputElement
      if (prevInput) prevInput.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text')
    const digits = pastedData.replace(/\D/g, '').slice(0, 6).split('')
    
    if (digits.length === 6) {
      const newOtp = [...form.getValues('otp')]
      digits.forEach((digit, index) => {
        newOtp[index] = digit
      })
      form.setValue('otp', newOtp)
      
      // Auto-submit after paste
      setTimeout(() => {
        form.handleSubmit(onVerifyOTP)()
      }, 100)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Phone Verification</h1>
          <p className="text-gray-600">Verify your phone number with OTP</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 'phone' ? <Phone className="h-5 w-5" /> : <Key className="h-5 w-5" />}
              {step === 'phone' ? 'Enter Phone Number' : 'Enter OTP Code'}
            </CardTitle>
            <CardDescription>
              {step === 'phone' 
                ? 'We&apos;ll send a verification code to your phone number' 
                : `Enter the 6-digit code sent to ${formatPhoneForDisplay(phoneNumber)}`
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 'phone' ? (
              <form onSubmit={form.handleSubmit(onSendOTP)} className="space-y-4">
                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+8801234567890"
                    {...form.register("phone", { 
                      required: "Phone number is required",
                      pattern: {
                        value: /^\+?[0-9]{11,15}$/,
                        message: "Please enter a valid phone number"
                      }
                    })}
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-500 mt-1">{form.formState.errors.phone.message}</p>
                  )}
                </div>

                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending Code...
                    </>
                  ) : (
                    "Send Verification Code"
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="otp">Verification Code</Label>
                  <div className="flex gap-2 justify-center">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <Input
                        key={index}
                        type="text"
                        maxLength={1}
                        data-otp-index={index}
                        className="text-center text-lg font-mono w-12 h-12"
                        value={form.watch(`otp.${index}`)}
                        onChange={(e) => handleOTPChange(index, e.target.value)}
                        onKeyDown={(e) => handleOTPKeyDown(index, e)}
                        onPaste={index === 0 ? handlePaste : undefined}
                        pattern="[0-9]"
                        inputMode="numeric"
                      />
                    ))}
                  </div>
                  {form.formState.errors.otp && (
                    <p className="text-sm text-red-500 mt-1 text-center">Please enter a valid 6-digit code</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleBackToPhone}
                    className="flex-1"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button 
                    type="button" 
                    onClick={form.handleSubmit(onVerifyOTP)}
                    disabled={isLoading} 
                    className="flex-1"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Verify
                      </>
                    )}
                  </Button>
                </div>

                <div className="text-center">
                  <Button 
                    type="button" 
                    variant="link" 
                    onClick={handleResendOTP}
                    disabled={countdown > 0}
                    className="text-sm"
                  >
                    {countdown > 0 ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Resend in {countdown}s
                      </>
                    ) : (
                      "Resend Code"
                    )}
                  </Button>
                </div>
              </div>
            )}

            {otpStatus && step === 'phone' && (
              <div className="mt-4 p-3 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-800">
                  {otpStatus.canSend 
                    ? "✅ Ready to send verification code" 
                    : `⏳ Wait ${otpStatus.timeRemaining} seconds before sending another code`
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Message Display */}
        {message && (
          <div className="mt-6">
            <Alert className={message.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              {message.type === 'success' ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600" />
              )}
              <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                {message.text}
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-gray-600">
              <p>1. <strong>Enter your phone number</strong> and click &quot;Send Verification Code&quot;</p>
              <p>2. <strong>Check your SMS</strong> for the 6-digit verification code</p>
              <p>3. <strong>Enter the code</strong> in the input boxes above (or paste the entire code)</p>
              <p>4. <strong>Click &quot;Verify&quot;</strong> or wait for auto-verification</p>
              <p className="text-orange-600">
                <strong>Note:</strong> Make sure your BulkSMS API credentials are configured
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default TestOTPPage