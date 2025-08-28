"use client"

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { CalendarFilters as CalendarFiltersType, LeaveType } from '@/types'
import { Filter, X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useDepartments } from '@/hooks/useDepartments'

interface CalendarFiltersProps {
  filters: CalendarFiltersType
  onFiltersChange: (filters: CalendarFiltersType) => void
}

export function CalendarFilters({ 
  filters, 
  onFiltersChange 
}: CalendarFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)
  
  // Fetch leave types
  const { data: leaveTypes, isLoading: isLoadingLeaveTypes } = useQuery({
    queryKey: ['leave-types'],
    queryFn: async () => {
      const response = await fetch('/api/leave-types')
      if (!response.ok) {
        throw new Error('Failed to fetch leave types')
      }
      const data = await response.json()
      return data.leaveTypes as LeaveType[]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // Fetch departments
  const { data: departments, isLoading: isLoadingDepartments } = useDepartments()

  const handleDepartmentChange = (department: string, checked: boolean) => {
    const newDepartments = checked
      ? [...filters.departments, department]
      : filters.departments.filter(d => d !== department)
    
    onFiltersChange({
      ...filters,
      departments: newDepartments
    })
  }

  const handleLeaveTypeChange = (leaveTypeId: string, checked: boolean) => {
    const newLeaveTypes = checked
      ? [...filters.leaveTypes, leaveTypeId]
      : filters.leaveTypes.filter(id => id !== leaveTypeId)
    
    onFiltersChange({
      ...filters,
      leaveTypes: newLeaveTypes
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      departments: [],
      leaveTypes: [],
      startDate: undefined,
      endDate: undefined
    })
  }

  const hasActiveFilters = filters.departments.length > 0 || filters.leaveTypes.length > 0

  // Show loading state
  if (isLoadingLeaveTypes || isLoadingDepartments) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Filters</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
            className="h-8 w-8 p-0"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {isOpen && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Filters</CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="h-8 w-8 p-0"
        >
          <Filter className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {isOpen && (
          <div className="space-y-4">
            {/* Departments Filter */}
            <div>
              <Label className="text-xs font-medium text-gray-700 mb-2 block">
                Departments
              </Label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {departments && Array.isArray(departments) && departments.length > 0 ? (
                  departments.map(department => (
                    <div key={department} className="flex items-center space-x-2">
                      <Checkbox
                        id={`dept-${department}`}
                        checked={filters.departments.includes(department)}
                        onCheckedChange={(checked) => 
                          handleDepartmentChange(department, checked as boolean)
                        }
                      />
                      <Label
                        htmlFor={`dept-${department}`}
                        className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {department}
                      </Label>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No departments available</p>
                )}
              </div>
            </div>

            {/* Leave Types Filter */}
            <div>
              <Label className="text-xs font-medium text-gray-700 mb-2 block">
                Leave Types
              </Label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {leaveTypes && Array.isArray(leaveTypes) && leaveTypes.length > 0 ? (
                  leaveTypes.map(leaveType => (
                    <div key={leaveType.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`leave-type-${leaveType.id}`}
                        checked={filters.leaveTypes.includes(leaveType.id)}
                        onCheckedChange={(checked) => 
                          handleLeaveTypeChange(leaveType.id, checked as boolean)
                        }
                      />
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded" 
                          style={{ backgroundColor: leaveType.color }}
                        />
                        <Label
                          htmlFor={`leave-type-${leaveType.id}`}
                          className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {leaveType.name}
                        </Label>
                        <Badge variant="secondary" className="text-xs">
                          {leaveType.code}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No leave types available</p>
                )}
              </div>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearFilters}
                className="w-full gap-2"
              >
                <X className="h-4 w-4" />
                Clear Filters
              </Button>
            )}
          </div>
        )}
        
        {!isOpen && hasActiveFilters && (
          <div className="flex flex-wrap gap-1">
            {filters.departments.map(dept => (
              <Badge key={dept} variant="secondary" className="text-xs">
                {dept}
              </Badge>
            ))}
            {filters.leaveTypes.map(typeId => {
              const leaveType = leaveTypes?.find(lt => lt.id === typeId)
              return leaveType ? (
                <Badge key={typeId} variant="secondary" className="text-xs">
                  {leaveType.code}
                </Badge>
              ) : null
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}