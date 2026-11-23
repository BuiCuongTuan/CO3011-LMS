import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AuthUser } from '../services/types';
import { DemoRoleSwitcher } from './DemoRoleSwitcher';
import { authService } from '../services/auth.service';

const state = vi.hoisted(() => ({ demo: undefined as AuthUser['demo'] }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => state }));
vi.mock('../services/auth.service', () => ({ authService: { switchDemoRole: vi.fn() } }));
afterEach(() => { cleanup(); vi.resetAllMocks(); state.demo = undefined; });

describe('demo role switching', () => {
  it('does not show controls for a regular account', () => {
    render(<DemoRoleSwitcher />);
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('restores the active demo role and shows the original login identity', () => {
    state.demo = { accountEmail: 'teacher@hcmut.edu.vn', activeRole: 'LECTURER', roles: ['ADMIN', 'LECTURER', 'STUDENT'] };
    render(<DemoRoleSwitcher />);
    expect((screen.getByLabelText('Chuyển vai trò demo') as HTMLSelectElement).value).toBe('LECTURER');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByText('teacher@hcmut.edu.vn')).toBeTruthy();
  });

  it('blocks duplicate switches while pending and preserves the role when the backend rejects access', async () => {
    state.demo = { accountEmail: 'teacher@hcmut.edu.vn', activeRole: 'ACCOUNT', roles: ['ADMIN', 'LECTURER', 'STUDENT'] };
    let rejectSwitch!: (error: unknown) => void;
    vi.mocked(authService.switchDemoRole).mockImplementation(() => new Promise((_resolve, reject) => { rejectSwitch = reject; }));
    render(<DemoRoleSwitcher />);
    const select = screen.getByLabelText('Chuyển vai trò demo') as HTMLSelectElement;
    await userEvent.setup().selectOptions(select, 'STUDENT');
    expect(authService.switchDemoRole).toHaveBeenCalledTimes(1);
    expect(authService.switchDemoRole).toHaveBeenCalledWith('STUDENT');
    expect(select.disabled).toBe(true);
    expect(screen.getByRole('status').textContent).toContain('Đang chuyển');
    rejectSwitch({ code: 'FORBIDDEN', message: 'Hồ sơ demo đang bị khóa.' });
    expect((await screen.findByRole('alert')).textContent).toContain('Hồ sơ demo đang bị khóa.');
    await waitFor(() => expect(select.disabled).toBe(false));
    expect(select.value).toBe('ACCOUNT');
  });
});
