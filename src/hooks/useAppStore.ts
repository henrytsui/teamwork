import { useAppStore } from '@/stores/app-store'

// Custom hooks for specific parts of the store
export const useUIState = () => {
  const { isSidebarOpen, isMobile, theme, toggleSidebar, setSidebarOpen, setMobile, setTheme } = useAppStore()
  
  return {
    isSidebarOpen,
    isMobile,
    theme,
    toggleSidebar,
    setSidebarOpen,
    setMobile,
    setTheme,
  }
}

export const useCalendarState = () => {
  const { calendarFilters, calendarView, updateCalendarFilters, setCalendarView } = useAppStore()
  
  return {
    calendarFilters,
    calendarView,
    updateCalendarFilters,
    setCalendarView,
  }
}

export const useDashboardState = () => {
  const { hiddenWidgets, toggleWidgetVisibility } = useAppStore()
  
  return {
    hiddenWidgets,
    toggleWidgetVisibility,
  }
}

export const useUserState = () => {
  const { currentUser, setCurrentUser } = useAppStore()
  
  return {
    currentUser,
    setCurrentUser,
  }
}

export const useAppActions = () => {
  const { resetStore } = useAppStore()
  
  return {
    resetStore,
  }
}