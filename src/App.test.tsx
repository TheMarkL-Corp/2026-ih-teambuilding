import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('test_renders_brand_and_corner_clock', () => {
    render(<App />);
    expect(screen.getByText(/2026 iH Team Building/i)).toBeTruthy();
    expect(screen.getByLabelText('Live event clock')).toBeTruthy();
  });

  it('test_hides_host_dock_in_stage_mode', () => {
    window.history.pushState({}, '', '?mode=stage');
    render(<App />);
    expect(screen.queryByText(/Manage Games/i)).toBeNull();
    expect(screen.queryByText(/Pop out Stage/i)).toBeNull();
  });

  it('test_disabling_bring_me_skips_it_in_navigation', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Manage Games/i }));
    const bringMeCheckbox = screen.getByRole('checkbox', { name: /Bring Me/i });
    if ((bringMeCheckbox as HTMLInputElement).checked) {
      fireEvent.click(bringMeCheckbox);
    }
    fireEvent.click(screen.getByRole('button', { name: /Check-in/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByRole('heading', { name: /Rules Briefing/i })).toBeTruthy();
  });
});
