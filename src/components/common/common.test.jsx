import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import KpiCard from './KpiCard';
import StatusChip from './StatusChip';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

describe('common components', () => {
  it('renders KPI content', () => {
    render(<KpiCard label="Total Requests" value="128" delta="+12% from last month" tone="success" />);

    expect(screen.getByText('Total Requests')).toBeInTheDocument();
    expect(screen.getByText('128')).toBeInTheDocument();
    expect(screen.getByText('+12% from last month')).toBeInTheDocument();
  });

  it('renders a status chip', () => {
    render(<StatusChip status="Approved" />);

    expect(screen.getByText('Approved')).toBeInTheDocument();
  });

  it('renders retry action in error state', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();

    render(<ErrorState title="Load failed" message="Try again." onRetry={onRetry} />);

    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders empty state action', async () => {
    const user = userEvent.setup();
    const onAction = jest.fn();

    render(<EmptyState title="No records" description="Nothing to show" actionLabel="Refresh" onAction={onAction} />);

    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
