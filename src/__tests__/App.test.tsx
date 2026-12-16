import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders initial Q4 Product Delivery preset and Corporate BS meter', () => {
    render(<App />);

    expect(screen.getByText(/SynergyTranslate/i)).toBeInTheDocument();
    expect(screen.getByText('94% — Hazard Level')).toBeInTheDocument();
    expect(screen.getByText(/"moving the needle"/)).toBeInTheDocument();
    expect(screen.getByTestId('provider-status-pill')).toHaveTextContent(
      'Configure AI Key'
    );
  });

  it('updates badges and tone labels when switching translation modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    const passiveTab = screen.getByRole('button', {
      name: /Passive-Aggressive Exec/i,
    });
    await user.click(passiveTab);

    expect(screen.getByText('RAW THOUGHT / MESSAGE')).toBeInTheDocument();
    expect(screen.getByText('PASSIVE-AGGRESSIVE EXEC')).toBeInTheDocument();
    expect(screen.getByText('Per My Last Email')).toBeInTheDocument();
  });

  it('opens AI Settings when Translate Now is clicked without a configured key', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Translate Now/i }));

    expect(
      screen.getByRole('dialog', { name: /AI Provider & API Key Settings/i })
    ).toBeInTheDocument();
  });

  it('allows configuring a provider and API key and updates the header status pill', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByTestId('provider-status-pill'));

    const dialog = screen.getByRole('dialog', {
      name: /AI Provider & API Key Settings/i,
    });

    await user.click(within(dialog).getByRole('button', { name: /^OpenAI\b/i }));
    const keyInput = within(dialog).getByLabelText(/OpenAI API Key/i);
    await user.type(keyInput, 'sk-test-12345');

    await user.click(within(dialog).getByRole('button', { name: /Save Settings/i }));

    expect(
      screen.queryByRole('dialog', { name: /AI Provider & API Key Settings/i })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('provider-status-pill')).toHaveTextContent(
      'OpenAI • gpt-4o-mini'
    );
  });

  it('opens the Security & Privacy Verification modal from the footer and lists allowed domains', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Verify Security/i }));

    const dialog = screen.getByRole('dialog', {
      name: /Security & Privacy Verification/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).getByText(/generativelanguage\.googleapis\.com/i)
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/api\.openai\.com/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/api\.anthropic\.com/i)).toBeInTheDocument();
  });
});
