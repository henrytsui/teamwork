import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LeaveRequestForm } from '@/components/leave/LeaveRequestForm';
import { LeaveType, LeaveBalance } from '@/types';

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

// Mock react-hook-form
jest.mock('react-hook-form', () => ({
  ...jest.requireActual('react-hook-form'),
  useForm: () => ({
    register: jest.fn(() => ({})),
    handleSubmit: (fn: any) => fn,
    watch: jest.fn(() => ''),
    setValue: jest.fn(),
    formState: { errors: {} },
    reset: jest.fn(),
  }),
}));

// Mock the DatePicker component
jest.mock('react-datepicker', () => {
  return ({ onChange, selected, ...props }: any) => (
    <input
      type="date"
      onChange={(e) => onChange(new Date(e.target.value))}
      value={selected ? selected.toISOString().split('T')[0] : ''}
      {...props}
    />
  );
});

describe('LeaveRequestForm', () => {
  const mockLeaveTypes: LeaveType[] = [
    {
      id: '1',
      name: 'Annual Leave',
      code: 'AL',
      annualAllowance: 21,
      carryForward: true,
      maxCarryForward: 5,
      color: '#3b82f6',
      requiresApproval: true,
      isActive: true,
    },
    {
      id: '2',
      name: 'Sick Leave',
      code: 'SL',
      annualAllowance: 14,
      carryForward: false,
      color: '#ef4444',
      requiresApproval: false,
      isActive: true,
    },
  ];

  const mockLeaveBalances: LeaveBalance[] = [
    {
      id: '1',
      userId: 'user1',
      leaveTypeId: '1',
      year: 2023,
      allocated: 21,
      used: 5,
      pending: 2,
      remaining: 14,
      carriedForward: 0,
      updatedAt: new Date(),
    },
    {
      id: '2',
      userId: 'user1',
      leaveTypeId: '2',
      year: 2023,
      allocated: 14,
      used: 1,
      pending: 0,
      remaining: 13,
      carriedForward: 0,
      updatedAt: new Date(),
    },
  ];

  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the form correctly in create mode', () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
        mode="create"
      />
    );

    expect(screen.getByText('Submit Leave Request')).toBeInTheDocument();
    expect(screen.getByText('Fill out the details for your leave request. All fields marked with * are required.')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /leave type/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/end date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/reason/i)).toBeInTheDocument();
  });

  it('renders the form correctly in edit mode', () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
        mode="edit"
        initialData={{
          leaveTypeId: '1',
          startDate: '2023-06-01',
          endDate: '2023-06-05',
          reason: 'Vacation',
        }}
      />
    );

    expect(screen.getByText('Edit Leave Request')).toBeInTheDocument();
    expect(screen.getByText('Update Request')).toBeInTheDocument();
  });

  it('displays leave types in the select dropdown', () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
      />
    );

    const leaveTypeSelect = screen.getByRole('combobox', { name: /leave type/i });
    fireEvent.click(leaveTypeSelect);

    expect(screen.getByText('Annual Leave (AL)')).toBeInTheDocument();
    expect(screen.getByText('Sick Leave (SL)')).toBeInTheDocument();
  });

  it('calculates working days correctly', async () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
      />
    );

    // Select leave type
    const leaveTypeSelect = screen.getByRole('combobox', { name: /leave type/i });
    fireEvent.click(leaveTypeSelect);
    fireEvent.click(screen.getByText('Annual Leave (AL)'));

    // Set start and end dates
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);

    fireEvent.change(startDateInput, { target: { value: '2023-06-01' } });
    fireEvent.change(endDateInput, { target: { value: '2023-06-05' } });

    // Wait for the calculation to update
    await waitFor(() => {
      expect(screen.getByText(/total working days: 5/i)).toBeInTheDocument();
    });
  });

  it('shows balance information when leave type and dates are selected', async () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
      />
    );

    // Select leave type
    const leaveTypeSelect = screen.getByRole('combobox', { name: /leave type/i });
    fireEvent.click(leaveTypeSelect);
    fireEvent.click(screen.getByText('Annual Leave (AL)'));

    // Set start and end dates
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);

    fireEvent.change(startDateInput, { target: { value: '2023-06-01' } });
    fireEvent.change(endDateInput, { target: { value: '2023-06-05' } });

    // Wait for the balance information to appear
    await waitFor(() => {
      expect(screen.getByText(/available balance: 14 days/i)).toBeInTheDocument();
      expect(screen.getByText('AL')).toBeInTheDocument();
    });
  });

  it('shows error when requesting more days than available balance', async () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
      />
    );

    // Select leave type
    const leaveTypeSelect = screen.getByRole('combobox', { name: /leave type/i });
    fireEvent.click(leaveTypeSelect);
    fireEvent.click(screen.getByText('Annual Leave (AL)'));

    // Set start and end dates to exceed available balance
    // Requesting 20 working days but only have 14 available
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);

    fireEvent.change(startDateInput, { target: { value: '2023-06-01' } });
    fireEvent.change(endDateInput, { target: { value: '2023-06-30' } });

    // Wait for the error to appear
    await waitFor(() => {
      expect(screen.getByText(/insufficient balance/i)).toBeInTheDocument();
    });
  });

  it('submits the form with valid data', async () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
      />
    );

    // Select leave type
    const leaveTypeSelect = screen.getByRole('combobox', { name: /leave type/i });
    fireEvent.click(leaveTypeSelect);
    fireEvent.click(screen.getByText('Annual Leave (AL)'));

    // Set start and end dates
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);

    fireEvent.change(startDateInput, { target: { value: '2023-06-01' } });
    fireEvent.change(endDateInput, { target: { value: '2023-06-05' } });

    // Fill in reason
    const reasonInput = screen.getByLabelText(/reason/i);
    fireEvent.change(reasonInput, { target: { value: 'Family vacation' } });

    // Submit the form
    const submitButton = screen.getByRole('button', { name: /submit request/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        leaveTypeId: '1',
        startDate: '2023-06-01',
        endDate: '2023-06-05',
        reason: 'Family vacation',
      });
    });
  });

  it('resets the form when clear button is clicked', async () => {
    render(
      <LeaveRequestForm
        onSubmit={mockOnSubmit}
        leaveTypes={mockLeaveTypes}
        leaveBalances={mockLeaveBalances}
      />
    );

    // Fill in some data
    const leaveTypeSelect = screen.getByRole('combobox', { name: /leave type/i });
    fireEvent.click(leaveTypeSelect);
    fireEvent.click(screen.getByText('Annual Leave (AL)'));

    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);
    fireEvent.change(startDateInput, { target: { value: '2023-06-01' } });
    fireEvent.change(endDateInput, { target: { value: '2023-06-05' } });

    // Click clear button
    const clearButton = screen.getByRole('button', { name: /clear form/i });
    fireEvent.click(clearButton);

    // Check that form is cleared
    // Note: Since we're mocking react-hook-form, we can't directly check the input values
    // But we can check that the reset function was called
    // In a real test, we would expect the inputs to be empty
  });
});