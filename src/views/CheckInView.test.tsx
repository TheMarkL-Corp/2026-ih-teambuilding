import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_EMPLOYEES } from '../data/employees';
import { CheckInView } from './CheckInView';

describe('CheckInView — Coordinator & Host Mode', () => {
  it('supports 3-4 letter autocomplete for English, Chinese, and ID and strictly 4 suit choices', () => {
    const onCheckIn = vi.fn();

    render(
      <CheckInView
        isStageMode={false}
        employees={DEFAULT_EMPLOYEES}
        muted={true}
        onCheckIn={onCheckIn}
      />
    );

    // Strictly 4 suit choices in radiogroup
    const radiogroup = screen.getByRole('radiogroup', { name: /Picked Suit/i });
    const suitButtons = within(radiogroup).getAllByRole('radio');
    expect(suitButtons).toHaveLength(4);

    // Type 3 letters -> "mar" matches Mark Leorna
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'mar' } });

    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByText(/Mark Leorna/i)).toBeInTheDocument();

    // Type "rya" -> matches both Ryan Chang and Ryan Li
    fireEvent.change(input, { target: { value: 'rya' } });
    expect(within(screen.getByRole('listbox')).getByText(/Ryan Chang/i)).toBeInTheDocument();
    expect(within(screen.getByRole('listbox')).getByText(/Ryan Li/i)).toBeInTheDocument();

    // Type Chinese character "黃" -> matches Frank Huang
    fireEvent.change(input, { target: { value: '黃' } });
    const frankOption = within(screen.getByRole('listbox')).getByText(/Frank Huang/i);
    fireEvent.mouseDown(frankOption.closest('button')!);

    // Pick Hearts and submit
    const heartsRadio = within(radiogroup).getByRole('radio', { name: /Hearts/i });
    fireEvent.click(heartsRadio);

    const checkInBtn = screen.getByRole('button', { name: /Check In Player/i });
    fireEvent.click(checkInBtn);

    expect(onCheckIn).toHaveBeenCalledWith('000000146', 'hearts');
    expect((input as HTMLInputElement).value).toBe('');
  });
});

describe('CheckInView — Stage Mode', () => {
  it('shows only live count and checked-in employee names on Stage', () => {
    const initialEmployees = DEFAULT_EMPLOYEES.map((emp) =>
      emp.employeeId === '000000146'
        ? {
            ...emp,
            checkedIn: true,
            suit: 'spades' as const,
            checkedInAt: '2026-12-23T10:01:00.000Z',
          }
        : emp
    );

    const { rerender } = render(
      <CheckInView isStageMode={true} employees={initialEmployees} muted={true} />
    );

    expect(screen.getByLabelText('Live checked-in count')).toHaveTextContent('1');
    expect(screen.getByText('/ 27')).toBeInTheDocument();
    expect(screen.getAllByText(/Frank Huang/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/David Lin/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Spades 黑桃/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Northwest Quadrant/i)).not.toBeInTheDocument();

    // Simulate Google Sheet update adding Mark Leorna as newest check-in
    const updatedEmployees = initialEmployees.map((emp) =>
      emp.employeeId === '000001881'
        ? {
            ...emp,
            checkedIn: true,
            suit: 'diamonds' as const,
            checkedInAt: '2026-12-23T10:02:30.000Z',
          }
        : emp
    );

    rerender(<CheckInView isStageMode={true} employees={updatedEmployees} muted={true} />);

    expect(screen.getByLabelText('Live checked-in count')).toHaveTextContent('2');
    expect(screen.getAllByText(/Mark Leorna/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/Southwest Quadrant/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Diamonds 菱形/i)).not.toBeInTheDocument();
  });
});
