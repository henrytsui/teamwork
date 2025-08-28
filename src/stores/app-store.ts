import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CalendarFilters } from '@/types'

// Define the store state
interface AppState {
  // UI state
  isSidebarOpen: boolean
  isMobile: boolean
  theme: 'light' | 'dark'
  
  // Calendar state
  calendarFilters: CalendarFilters
  calendarView: 'month' | 'week' | 'day' | 'agenda'
  
  // Dashboard state
  hiddenWidgets: string[]
  
  // User state
  currentUser: {
    id: string
    email: string
    name: string
    role: 'EMPLOYEE' | 'SUPERVISOR' | 'ADMIN'
  } | null
  
  // Actions
  toggleSidebar: () => void
  setSidebarOpen: (isOpen: boolean) => void
  setMobile: (isMobile: boolean) => void
  setTheme: (theme: 'light' | 'dark') => void
  updateCalendarFilters: (filters: Partial<CalendarFilters>) => void
  setCalendarView: (view: 'month' | 'week' | 'day' | 'agenda') => void
  toggleWidgetVisibility: (widgetId: string) => void
  setCurrentUser: (user: AppState['currentUser']) => void
  resetStore: () => void
}

// Initial state
const initialState = {
  isSidebarOpen: false,
  isMobile: false,
  theme: 'light' as const,
  calendarFilters: {
    departments: [],
    leaveTypes: [],
  },
  calendarView: 'month' as const,
  hiddenWidgets: [],
  currentUser: null,
}

// Create the store with persistence
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // UI actions
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
      setMobile: (isMobile) => set({ isMobile }),
      setTheme: (theme) => set({ theme }),
      
      // Calendar actions
      updateCalendarFilters: (filters) => 
        set((state) => ({
          calendarFilters: {
            ...state.calendarFilters,
            ...filters
          }
        })),
      setCalendarView: (view) => set({ calendarView: view }),
      
      // Dashboard actions
      toggleWidgetVisibility: (widgetId) => 
        set((state) => ({
          hiddenWidgets: state.hiddenWidgets.includes(widgetId)
            ? state.hiddenWidgets.filter(id => id !== widgetId)
            : [...state.hiddenWidgets, widgetId]
        })),
      
      // User actions
      setCurrentUser: (user) => set({ currentUser: user }),
      
      // Reset action
      resetStore: () => set(initialState),
    }),
    {
      name: 'app-storage', // unique name for localStorage key
      partialize: (state) => ({
        theme: state.theme,
        calendarFilters: state.calendarFilters,
        calendarView: state.calendarView,
        hiddenWidgets: state.hiddenWidgets,
      }), // only persist specific parts of the state
    }
  )
)