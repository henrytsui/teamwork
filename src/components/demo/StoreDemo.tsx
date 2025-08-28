'use client'

import React from 'react'
import { useUIState, useCalendarState, useUserState, useDashboardState } from '@/hooks/useAppStore'

export function StoreDemo() {
  const { isSidebarOpen, theme, toggleSidebar, setTheme } = useUIState()
  const { calendarFilters, calendarView, updateCalendarFilters, setCalendarView } = useCalendarState()
  const { currentUser, setCurrentUser } = useUserState()
  const { hiddenWidgets, toggleWidgetVisibility } = useDashboardState()
  
  const handleLogin = () => {
    setCurrentUser({
      id: '1',
      email: 'john.doe@company.com',
      name: 'John Doe',
      role: 'EMPLOYEE'
    })
  }
  
  const handleLogout = () => {
    setCurrentUser(null)
  }
  
  const toggleDepartmentFilter = (department: string) => {
    const newDepartments = calendarFilters.departments.includes(department)
      ? calendarFilters.departments.filter((d: string) => d !== department)
      : [...calendarFilters.departments, department]
    
    updateCalendarFilters({ departments: newDepartments })
  }
  
  const toggleLeaveTypeFilter = (leaveType: string) => {
    const newLeaveTypes = calendarFilters.leaveTypes.includes(leaveType)
      ? calendarFilters.leaveTypes.filter((lt: string) => lt !== leaveType)
      : [...calendarFilters.leaveTypes, leaveType]
    
    updateCalendarFilters({ leaveTypes: newLeaveTypes })
  }
  
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center"> Zustand Store Demo </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* UI State Section */}
        <div className="border p-4 rounded-lg bg-white shadow-sm">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">UI State</h2>
          <div className="space-y-2">
            <p><span className="font-medium">Sidebar:</span> {isSidebarOpen ? 'Open' : 'Closed'}</p>
            <p><span className="font-medium">Theme:</span> {theme}</p>
            <p><span className="font-medium">Mobile View:</span> {useUIState().isMobile ? 'Yes' : 'No'}</p>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <button 
              onClick={toggleSidebar}
              className="px-3 py-1.5 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
            >
              Toggle Sidebar
            </button>
            <button 
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="px-3 py-1.5 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
            >
              Toggle Theme
            </button>
          </div>
        </div>
        
        {/* User State Section */}
        <div className="border p-4 rounded-lg bg-white shadow-sm">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">User State</h2>
          {currentUser ? (
            <div className="space-y-2">
              <p><span className="font-medium">Name:</span> {currentUser.name}</p>
              <p><span className="font-medium">Email:</span> {currentUser.email}</p>
              <p><span className="font-medium">Role:</span> {currentUser.role}</p>
              <button 
                onClick={handleLogout}
                className="mt-3 px-3 py-1.5 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div>
              <p className="text-gray-600 mb-3">Not logged in</p>
              <button 
                onClick={handleLogin}
                className="px-3 py-1.5 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
              >
                Login as John Doe
              </button>
            </div>
          )}
        </div>
        
        {/* Calendar State Section */}
        <div className="border p-4 rounded-lg bg-white shadow-sm">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">Calendar State</h2>
          <div className="space-y-2">
            <p><span className="font-medium">View:</span> {calendarView}</p>
            <p><span className="font-medium">Departments:</span> {calendarFilters.departments.join(', ') || 'None'}</p>
            <p><span className="font-medium">Leave Types:</span> {calendarFilters.leaveTypes.join(', ') || 'None'}</p>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-4">
            <button 
              onClick={() => setCalendarView('month')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarView === 'month' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
              }`}
            >
              Month View
            </button>
            <button 
              onClick={() => setCalendarView('week')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarView === 'week' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
              }`}
            >
              Week View
            </button>
            <button 
              onClick={() => setCalendarView('day')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarView === 'day' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
              }`}
            >
              Day View
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-3">
            <button 
              onClick={() => toggleDepartmentFilter('HR')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarFilters.departments.includes('HR')
                  ? 'bg-purple-600 text-white' 
                  : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
              }`}
            >
              Toggle HR Filter
            </button>
            <button 
              onClick={() => toggleDepartmentFilter('IT')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarFilters.departments.includes('IT')
                  ? 'bg-purple-600 text-white' 
                  : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
              }`}
            >
              Toggle IT Filter
            </button>
            <button 
              onClick={() => toggleLeaveTypeFilter('AL')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarFilters.leaveTypes.includes('AL')
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
              }`}
            >
              Toggle AL Filter
            </button>
            <button 
              onClick={() => toggleLeaveTypeFilter('SL')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                calendarFilters.leaveTypes.includes('SL')
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
              }`}
            >
              Toggle SL Filter
            </button>
          </div>
        </div>
        
        {/* Dashboard State Section */}
        <div className="border p-4 rounded-lg bg-white shadow-sm">
          <h2 className="text-lg font-semibold mb-3 text-gray-800">Dashboard State</h2>
          <div className="space-y-2">
            <p><span className="font-medium">Hidden Widgets:</span> {hiddenWidgets.join(', ') || 'None'}</p>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-4">
            <button 
              onClick={() => toggleWidgetVisibility('pending-requests')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                hiddenWidgets.includes('pending-requests')
                  ? 'bg-orange-600 text-white' 
                  : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
              }`}
            >
              Toggle Pending Requests Widget
            </button>
            <button 
              onClick={() => toggleWidgetVisibility('team-availability')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                hiddenWidgets.includes('team-availability')
                  ? 'bg-orange-600 text-white' 
                  : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
              }`}
            >
              Toggle Team Availability Widget
            </button>
            <button 
              onClick={() => toggleWidgetVisibility('leave-stats')}
              className={`px-3 py-1.5 rounded text-sm transition-colors ${
                hiddenWidgets.includes('leave-stats')
                  ? 'bg-orange-600 text-white' 
                  : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
              }`}
            >
              Toggle Leave Stats Widget
            </button>
          </div>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">How to Use the Store</h3>
        <ul className="list-disc pl-5 space-y-1 text-blue-700">
          <li>Import specific hooks like <code className="bg-blue-100 px-1 rounded">useUIState</code>, <code className="bg-blue-100 px-1 rounded">useCalendarState</code>, etc.</li>
          <li>Each hook provides access to a specific slice of the application state</li>
          <li>State is automatically persisted to localStorage for a better user experience</li>
          <li>Use the actions to update state, which will automatically re-render components that depend on that state</li>
        </ul>
      </div>
    </div>
  )
}