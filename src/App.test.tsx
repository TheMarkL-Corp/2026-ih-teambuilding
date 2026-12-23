import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
    window.scrollTo = vi.fn();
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

  it('test_renders_standalone_coordinator_mode_without_host_dock', () => {
    window.history.pushState({}, '', '?mode=checkin');
    render(<App />);
    expect(screen.getByText(/Coordinator Check-In Desk/i)).toBeTruthy();
    expect(screen.queryByText(/Manage Games/i)).toBeNull();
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

  it('test_start_event_cta_and_clean_photo_mode_with_escape', async () => {
    render(<App />);
    const startBtn = screen.getByRole('button', { name: /Start Event/i });
    fireEvent.click(startBtn);
    expect(await screen.findByText(/MAIN STAGE \(FRONT\)/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Group Photo & Wrap-up/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Clean Photo/i }));
    expect(screen.queryByLabelText('Live event clock')).toBeNull();
    expect(screen.queryByRole('button', { name: /Manage Games/i })).toBeNull();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByLabelText('Live event clock')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Manage Games/i })).toBeTruthy();
  });
});
