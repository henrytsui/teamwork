import { useAppStore } from '../../stores/app-store'

// Mock localStorage for persistence tests
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('App Store', () => {
  beforeEach(() => {
    // Clear the store before each test
    useAppStore.getState().resetStore()
    localStorageMock.getItem.mockClear()
    localStorageMock.setItem.mockClear()
  })

  it('should initialize with default values', () => {
    const state = useAppStore.getState()
    
    expect(state.isSidebarOpen).toBe(false)
    expect(state.isMobile).toBe(false)
    expect(state.theme).toBe('light')
    expect(state.calendarFilters).toEqual({
      departments: [],
      leaveTypes: [],
    })
    expect(state.calendarView).toBe('month')
    expect(state.hiddenWidgets).toEqual([])
    expect(state.currentUser).toBeNull()
  })

  it('should toggle sidebar state', () => {
    const { toggleSidebar } = useAppStore.getState()
    
    expect(useAppStore.getState().isSidebarOpen).toBe(false)
    
    toggleSidebar()
    expect(useAppStore.getState().isSidebarOpen).toBe(true)
    
    toggleSidebar()
    expect(useAppStore.getState().isSidebarOpen).toBe(false)
  })

  it('should set sidebar open state', () => {
    const { setSidebarOpen } = useAppStore.getState()
    
    setSidebarOpen(true)
    expect(useAppStore.getState().isSidebarOpen).toBe(true)
    
    setSidebarOpen(false)
    expect(useAppStore.getState().isSidebarOpen).toBe(false)
  })

  it('should set mobile state', () => {
    const { setMobile } = useAppStore.getState()
    
    setMobile(true)
    expect(useAppStore.getState().isMobile).toBe(true)
    
    setMobile(false)
    expect(useAppStore.getState().isMobile).toBe(false)
  })

  it('should set theme', () => {
    const { setTheme } = useAppStore.getState()
    
    setTheme('dark')
    expect(useAppStore.getState().theme).toBe('dark')
    
    setTheme('light')
    expect(useAppStore.getState().theme).toBe('light')
  })

  it('should update calendar filters', () => {
    const { updateCalendarFilters } = useAppStore.getState()
    
    updateCalendarFilters({ departments: ['HR', 'IT'] })
    expect(useAppStore.getState().calendarFilters.departments).toEqual(['HR', 'IT'])
    
    updateCalendarFilters({ leaveTypes: ['AL', 'SL'] })
    expect(useAppStore.getState().calendarFilters.leaveTypes).toEqual(['AL', 'SL'])
    expect(useAppStore.getState().calendarFilters.departments).toEqual(['HR', 'IT'])
  })

  it('should set calendar view', () => {
    const { setCalendarView } = useAppStore.getState()
    
    setCalendarView('week')
    expect(useAppStore.getState().calendarView).toBe('week')
    
    setCalendarView('day')
    expect(useAppStore.getState().calendarView).toBe('day')
  })

  it('should toggle widget visibility', () => {
    const { toggleWidgetVisibility } = useAppStore.getState()
    
    toggleWidgetVisibility('widget1')
    expect(useAppStore.getState().hiddenWidgets).toEqual(['widget1'])
    
    toggleWidgetVisibility('widget2')
    expect(useAppStore.getState().hiddenWidgets).toEqual(['widget1', 'widget2'])
    
    toggleWidgetVisibility('widget1')
    expect(useAppStore.getState().hiddenWidgets).toEqual(['widget2'])
  })

  it('should set current user', () => {
    const { setCurrentUser } = useAppStore.getState()
    const user = {
      id: '1',
      email: 'test@example.com',
      name: 'Test User',
      role: 'EMPLOYEE' as const,
    }
    
    setCurrentUser(user)
    expect(useAppStore.getState().currentUser).toEqual(user)
    
    setCurrentUser(null)
    expect(useAppStore.getState().currentUser).toBeNull()
  })

  it('should reset store to initial state', () => {
    const { 
      setSidebarOpen, 
      setMobile, 
      setTheme, 
      updateCalendarFilters, 
      setCalendarView, 
      toggleWidgetVisibility, 
      setCurrentUser,
      resetStore 
    } = useAppStore.getState()
    
    // Modify state
    setSidebarOpen(true)
    setMobile(true)
    setTheme('dark')
    updateCalendarFilters({ departments: ['HR'] })
    setCalendarView('week')
    toggleWidgetVisibility('widget1')
    setCurrentUser({
      id: '1',
      email: 'test@example.com',
      name: 'Test User',
      role: 'EMPLOYEE' as const,
    })
    
    // Verify state was modified
    expect(useAppStore.getState().isSidebarOpen).toBe(true)
    expect(useAppStore.getState().isMobile).toBe(true)
    expect(useAppStore.getState().theme).toBe('dark')
    expect(useAppStore.getState().calendarFilters.departments).toEqual(['HR'])
    expect(useAppStore.getState().calendarView).toBe('week')
    expect(useAppStore.getState().hiddenWidgets).toEqual(['widget1'])
    expect(useAppStore.getState().currentUser).not.toBeNull()
    
    // Reset store
    resetStore()
    
    // Verify state was reset to initial values
    expect(useAppStore.getState().isSidebarOpen).toBe(false)
    expect(useAppStore.getState().isMobile).toBe(false)
    expect(useAppStore.getState().theme).toBe('light')
    expect(useAppStore.getState().calendarFilters).toEqual({
      departments: [],
      leaveTypes: [],
    })
    expect(useAppStore.getState().calendarView).toBe('month')
    expect(useAppStore.getState().hiddenWidgets).toEqual([])
    expect(useAppStore.getState().currentUser).toBeNull()
  })
})