"use client"

import { useState, useEffect, useMemo } from "react"
import { useSession } from "next-auth/react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Users, 
  BarChart3,
  Settings,
  Move,
  X,
  Clock
} from "lucide-react"
import { 
  PendingRequestsWidget 
} from "@/components/dashboard/PendingRequestsWidget"
import { 
  TeamAvailabilityWidget 
} from "@/components/dashboard/TeamAvailabilityWidget"
import { 
  LeaveStatsWidget 
} from "@/components/dashboard/LeaveStatsWidget"
import { 
  LeaveBalanceCard 
} from "@/components/dashboard/LeaveBalanceCard"
import { useLeaveBalances } from "@/hooks/useLeaveRequests"
import { useDashboardData } from "@/hooks/useDashboardData"

// Define widget types
type WidgetType = 
  | 'pendingRequests'
  | 'teamAvailability'
  | 'leaveStats'
  | 'leaveBalance'
  | 'quickActions'
  | 'recentActivity'

interface WidgetConfig {
  id: string
  type: WidgetType
  title: string
  icon: React.ReactNode
  isVisible: boolean
  isDraggable?: boolean
}

interface DashboardLayoutProps {
  onLayoutChange?: (layout: WidgetConfig[]) => void
}

export function DashboardLayout({ onLayoutChange }: DashboardLayoutProps) {
  const { data: session } = useSession()
  const { data: dashboardData } = useDashboardData()
  const { data: leaveBalances = [], isLoading: isBalancesLoading } = useLeaveBalances()
  
  // Default widget configuration
  const defaultWidgets = useMemo(() => [
    {
      id: 'pending-requests',
      type: 'pendingRequests' as WidgetType,
      title: 'Pending Requests',
      icon: <Clock className="h-4 w-4" />,
      isVisible: true,
      isDraggable: true
    },
    {
      id: 'team-availability',
      type: 'teamAvailability' as WidgetType,
      title: 'Team Availability',
      icon: <Users className="h-4 w-4" />,
      isVisible: true,
      isDraggable: true
    },
    {
      id: 'leave-stats',
      type: 'leaveStats' as WidgetType,
      title: 'Leave Statistics',
      icon: <BarChart3 className="h-4 w-4" />,
      isVisible: true,
      isDraggable: true
    },
    {
      id: 'leave-balance',
      type: 'leaveBalance' as WidgetType,
      title: 'Leave Balances',
      icon: <Calendar className="h-4 w-4" />,
      isVisible: true,
      isDraggable: true
    },
    {
      id: 'quick-actions',
      type: 'quickActions' as WidgetType,
      title: 'Quick Actions',
      icon: <Settings className="h-4 w-4" />,
      isVisible: true,
      isDraggable: false
    },
    {
      id: 'recent-activity',
      type: 'recentActivity' as WidgetType,
      title: 'Recent Activity',
      icon: <LayoutDashboard className="h-4 w-4" />,
      isVisible: true,
      isDraggable: false
    }
  ], [])

  const [widgets, setWidgets] = useState<WidgetConfig[]>(defaultWidgets)
  const [isEditing, setIsEditing] = useState(false)

  // Load user's custom layout from localStorage
  useEffect(() => {
    const savedLayout = localStorage.getItem('dashboard-layout')
    if (savedLayout) {
      try {
        const parsedLayout = JSON.parse(savedLayout)
        // Merge with default widgets to ensure all widgets are present
        const mergedLayout = defaultWidgets.map(defaultWidget => {
          const savedWidget = parsedLayout.find((w: WidgetConfig) => w.id === defaultWidget.id)
          return savedWidget || defaultWidget
        })
        setWidgets(mergedLayout)
      } catch (e) {
        console.error('Failed to parse saved layout', e)
      }
    }
  }, [defaultWidgets])

  // Save layout to localStorage when it changes
  useEffect(() => {
    if (widgets.length > 0) {
      localStorage.setItem('dashboard-layout', JSON.stringify(widgets))
      if (onLayoutChange) {
        onLayoutChange(widgets)
      }
    }
  }, [widgets, onLayoutChange])

  // Toggle widget visibility
  const toggleWidgetVisibility = (id: string) => {
    setWidgets(prev => prev.map(widget => 
      widget.id === id ? { ...widget, isVisible: !widget.isVisible } : widget
    ))
  }

  // Reset to default layout
  const resetToDefault = () => {
    setWidgets(defaultWidgets)
  }

  // Render widget based on type
  const renderWidget = (type: WidgetType) => {
    switch (type) {
      case 'pendingRequests':
        return <PendingRequestsWidget />
      case 'teamAvailability':
        return <TeamAvailabilityWidget />
      case 'leaveStats':
        return <LeaveStatsWidget />
      case 'leaveBalance':
        return <LeaveBalanceCard balances={leaveBalances} />
      case 'quickActions':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full justify-start" size="lg" asChild>
                <a href="/leave-request">
                  <FileText className="mr-2 h-4 w-4" />
                  Request Leave
                </a>
              </Button>
              <Button variant="outline" className="w-full justify-start" size="lg" asChild>
                <a href="/calendar">
                  <Calendar className="mr-2 h-4 w-4" />
                  View Team Calendar
                </a>
              </Button>
            </CardContent>
          </Card>
        )
      case 'recentActivity':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Leave approved</p>
                    <p className="text-xs text-gray-500">Dec 23-30 Annual Leave</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Request submitted</p>
                    <p className="text-xs text-gray-500">Jan 15 Personal Leave</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Balance updated</p>
                    <p className="text-xs text-gray-500">2024 Annual allocation</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      default:
        return null
    }
  }

  // Filter visible widgets
  const visibleWidgets = widgets.filter(widget => widget.isVisible)

  return (
    <div className="space-y-6">
      {/* Dashboard Controls */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <div className="flex space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Done' : 'Customize'}
          </Button>
          {isEditing && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={resetToDefault}
            >
              Reset Layout
            </Button>
          )}
        </div>
      </div>

      {/* Widget Customization Panel */}
      {isEditing && (
        <Card>
          <CardHeader>
            <CardTitle>Customize Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {widgets.map((widget) => (
                <div 
                  key={widget.id} 
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    widget.isVisible ? 'bg-primary/5 border-primary' : 'bg-muted'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {widget.icon}
                    <span className="text-sm font-medium">{widget.title}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleWidgetVisibility(widget.id)}
                  >
                    {widget.isVisible ? (
                      <X className="h-4 w-4 text-red-500" />
                    ) : (
                      <Move className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {visibleWidgets.map((widget) => (
          <div key={widget.id} className="relative">
            {isEditing && widget.isDraggable && (
              <div className="absolute top-2 right-2 z-10">
                <Button variant="ghost" size="icon" className="cursor-move">
                  <Move className="h-4 w-4" />
                </Button>
              </div>
            )}
            {renderWidget(widget.type)}
          </div>
        ))}
      </div>
    </div>
  )
}