"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useState, useEffect } from "react"
import { format, differenceInBusinessDays, addDays, isWeekend } from "date-fns"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"

import { LeaveRequestFormData, LeaveType, LeaveBalance } from "@/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert } from "@/components/ui/alert"
import { Calendar, Clock, AlertCircle, CheckCircle } from "lucide-react"

// Form validation schema
const leaveRequestSchema = z.object({
  leaveTypeId: z.string().min(1, "Leave type is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  reason: z.string().optional()
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end >= start
}, {
  message: "End date must be after or equal to start date",
  path: ["endDate"]
})

type FormData = z.infer<typeof leaveRequestSchema>

interface LeaveRequestFormProps {
  onSubmit?: (request: LeaveRequestFormData) => void
  initialData?: Partial<LeaveRequestFormData>
  mode?: 'create' | 'edit'
  leaveTypes?: LeaveType[]
  leaveBalances?: LeaveBalance[]
}

// Helper function to calculate working days (excluding weekends)
function calculateWorkingDays(startDate: Date, endDate: Date): number {
  if (startDate > endDate) return 0
  
  let count = 0
  const current = new Date(startDate)
  
  while (current <= endDate) {
    const dayOfWeek = current.getDay()
    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      count++
    }
    current.setDate(current.getDate() + 1)
  }
  
  return count
}

// Helper function to check if a date is a business day
const isBusinessDay = (date: Date) => {
  const day = date.getDay()
  return day !== 0 && day !== 6 // Not Sunday (0) or Saturday (6)
}

export function LeaveRequestForm({ 
  onSubmit, 
  initialData, 
  mode = 'create',
  leaveTypes = [],
  leaveBalances = []
}: LeaveRequestFormProps) {
  const [selectedLeaveType, setSelectedLeaveType] = useState<LeaveType | null>(null)
  const [calculatedDays, setCalculatedDays] = useState<number>(0)
  const [availableBalance, setAvailableBalance] = useState<number | null>(null)
  const [balanceError, setBalanceError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset
  } = useForm<FormData>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: {
      leaveTypeId: initialData?.leaveTypeId || "",
      startDate: initialData?.startDate || "",
      endDate: initialData?.endDate || "",
      reason: initialData?.reason || ""
    }
  })

  const watchedStartDate = watch("startDate")
  const watchedEndDate = watch("endDate")
  const watchedLeaveTypeId = watch("leaveTypeId")

  // Update selected leave type when form value changes
  useEffect(() => {
    if (watchedLeaveTypeId) {
      const leaveType = leaveTypes.find(lt => lt.id === watchedLeaveTypeId)
      setSelectedLeaveType(leaveType || null)
      
      // Update available balance
      if (leaveType) {
        const balance = leaveBalances.find(lb => lb.leaveTypeId === leaveType.id)
        setAvailableBalance(balance?.remaining || 0)
      }
    }
  }, [watchedLeaveTypeId, leaveTypes, leaveBalances])

  // Calculate working days when dates change
  useEffect(() => {
    if (watchedStartDate && watchedEndDate) {
      const startDate = new Date(watchedStartDate)
      const endDate = new Date(watchedEndDate)
      
      if (startDate <= endDate) {
        const workingDays = calculateWorkingDays(startDate, endDate)
        setCalculatedDays(workingDays)
        
        // Validate against available balance
        if (availableBalance !== null && workingDays > availableBalance) {
          setBalanceError(`Insufficient balance. You have ${availableBalance} days available, but requesting ${workingDays} days.`)
        } else {
          setBalanceError(null)
        }
      }
    }
  }, [watchedStartDate, watchedEndDate, availableBalance])

  const handleFormSubmit = async (data: FormData) => {
    if (balanceError) {
      return // Don't submit if there's a balance error
    }

    setIsSubmitting(true)
    try {
      const formattedData: LeaveRequestFormData = {
        ...data,
        startDate: data.startDate,
        endDate: data.endDate
      }
      
      await onSubmit?.(formattedData)
      
      if (mode === 'create') {
        reset() // Reset form after successful submission
        setCalculatedDays(0)
        setAvailableBalance(null)
        setSelectedLeaveType(null)
      }
    } catch (error) {
      console.error('Error submitting leave request:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          {mode === 'create' ? 'Submit Leave Request' : 'Edit Leave Request'}
        </CardTitle>
        <CardDescription>
          Fill out the details for your leave request. All fields marked with * are required.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Leave Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="leaveTypeId">Leave Type *</Label>
            <Select
              value={watchedLeaveTypeId}
              onValueChange={(value) => setValue("leaveTypeId", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select leave type" />
              </SelectTrigger>
              <SelectContent>
                {leaveTypes.map((leaveType) => (
                  <SelectItem key={leaveType.id} value={leaveType.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: leaveType.color }}
                      />
                      <span>{leaveType.name} ({leaveType.code})</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.leaveTypeId && (
              <p className="text-sm text-red-500">{errors.leaveTypeId.message}</p>
            )}
          </div>

          {/* Date Range Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                {...register("startDate")}
                min={format(new Date(), "yyyy-MM-dd")}
              />
              {errors.startDate && (
                <p className="text-sm text-red-500">{errors.startDate.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                {...register("endDate")}
                min={watchedStartDate || format(new Date(), "yyyy-MM-dd")}
              />
              {errors.endDate && (
                <p className="text-sm text-red-500">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          {/* Calculated Information */}
          {calculatedDays > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Total working days: {calculatedDays}</span>
              </div>
              
              {selectedLeaveType && availableBalance !== null && (
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" style={{ borderColor: selectedLeaveType.color }}>
                      {selectedLeaveType.code}
                    </Badge>
                    <span className="text-sm">Available Balance: {availableBalance} days</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {balanceError ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Balance Error Alert */}
          {balanceError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <div>
                <h4>Insufficient Balance</h4>
                <p className="text-sm">{balanceError}</p>
              </div>
            </Alert>
          )}

          {/* Reason (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason (Optional)</Label>
            <Textarea
              id="reason"
              placeholder="Please provide a reason for your leave request..."
              {...register("reason")}
              rows={3}
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <Button 
              type="submit" 
              disabled={isSubmitting || !!balanceError || calculatedDays === 0}
              className="flex-1"
            >
              {isSubmitting ? "Submitting..." : mode === 'create' ? "Submit Request" : "Update Request"}
            </Button>
            
            {mode === 'create' && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => reset()}
                disabled={isSubmitting}
              >
                Clear Form
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}