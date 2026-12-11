import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../app/App';
import { usePresentation } from '../state/presentation-store';
import { regionById } from '../content/explanations/brain-regions';
import { lyingPathways } from '../content/scenarios/lying';

// WebGL is not available in jsdom: replace 3D scenes with labelled placeholders.
vi.mock('../components/3d/SceneFrame', async () => {
  const React = await import('react');
  const Placeholder = (props: Record<string, unknown>) =>
    React.createElement('div', { 'data-testid': 'scene-placeholder', 'data-props': JSON.stringify(props, (_k, v) => (typeof v === 'function' ? undefined : v)) });
  return {
    SceneFrame: ({ children, overlay, caption }: { children: React.ReactNode; overlay?: React.ReactNode; caption?: React.ReactNode }) =>
      React.createElement('div', null, overlay, children, caption),
    LazyBrainScene: Placeholder,
    LazyImpulseScene: Placeholder,
    LazyVignetteScene: Placeholder,
    LazyPauseScene: Placeholder,
  };
});

const initial = usePresentation.getState();
beforeEach(() => usePresentation.setState(initial, true));

const sceneProps = () => JSON.parse(screen.getByTestId('scene-placeholder').getAttribute('data-props')!);

describe('App', () => {
  it('renders in Hebrew RTL and starts from the cover', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('להבין מה קורה לפני שפועלים');
    await userEvent.click(screen.getByTestId('start'));
    expect(await screen.findByRole('heading', { level: 1, name: 'מה זה ADHD?' })).toBeInTheDocument();
  });

  it('navigates with next/previous and the stepper, and can skip sections', async () => {
    usePresentation.setState({ started: true });
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'מה זה ADHD?' });
    await userEvent.click(screen.getByTestId('next'));
    expect(await screen.findByRole('heading', { level: 1, name: 'המוח וויסות עצמי' })).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('nav-pause'));
    expect(await screen.findByRole('heading', { level: 1, name: /עצירה/ })).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('prev'));
    expect(await screen.findByRole('heading', { level: 1, name: 'לקחת בלי רשות' })).toBeInTheDocument();
  });

  it('supports keyboard navigation (RTL arrows) and space to pause', async () => {
    usePresentation.setState({ started: true });
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'מה זה ADHD?' });
    await userEvent.keyboard('{ArrowLeft}');
    expect(await screen.findByRole('heading', { level: 1, name: 'המוח וויסות עצמי' })).toBeInTheDocument();
    (document.activeElement as HTMLElement)?.blur();
    await userEvent.keyboard(' ');
    expect(usePresentation.getState().paused).toBe(true);
  });

  it('selecting a brain region shows its explanation and passes the selection to the 3D scene', async () => {
    usePresentation.setState({ started: true });
    render(<App />);
    await userEvent.click(await screen.findByTestId('tab-brain'));
    await userEvent.click(screen.getByTestId('region-rifg'));
    expect(screen.getByTestId('region-info')).toHaveTextContent(regionById.rifg.name);
    expect(sceneProps().selected).toBe('rifg');
    await userEvent.click(screen.getByTestId('view-simplified'));
    expect(sceneProps().view).toBe('simplified');
  });

  it('switches between simple and detailed explanations', async () => {
    usePresentation.setState({ started: true });
    render(<App />);
    await screen.findByText(/ADHD הוא דרך שבה המוח מתפתח/);
    await userEvent.click(screen.getByTestId('detail-detailed'));
    expect(await screen.findByText(/מצב נוירו-התפתחותי: הוא קשור לאופן/)).toBeInTheDocument();
  });

  it('reveals discussion prompts and shows therapist notes only in therapist mode', async () => {
    usePresentation.setState({ started: true });
    render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'מה זה ADHD?' });
    expect(screen.queryByText(/מה ידעת על ADHD לפני היום/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'חשיפת שאלה 1' }));
    expect(screen.getByText(/מה ידעת על ADHD לפני היום/)).toBeInTheDocument();
    expect(screen.queryByLabelText('הערות למטפלת')).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId('therapist-toggle'));
    expect(await screen.findByLabelText('הערות למטפלת')).toBeInTheDocument();
  });

  it('impulse section: steps through stages and switches to path comparison', async () => {
    usePresentation.setState({ started: true, sectionIndex: 2 });
    render(<App />);
    const card = await screen.findByTestId('impulse-stage-card');
    expect(card).toHaveTextContent('מצב או גירוי');
    await userEvent.click(screen.getByTestId('impulse-next'));
    expect(await screen.findByText(/2\. דחף או רצון/)).toBeInTheDocument();
    expect(sceneProps().view).toEqual({ kind: 'stages', stage: 1 });
    await userEvent.click(screen.getByTestId('impulse-stage-4'));
    expect(sceneProps().view.stage).toBe(4);
    await userEvent.click(screen.getByTestId('tab-compare'));
    await userEvent.click(screen.getByTestId('path-alternative'));
    expect(sceneProps().view).toEqual({ kind: 'path', mode: 'alternative' });
  });

  it('lying section: explores a pathway through all facets', async () => {
    usePresentation.setState({ started: true, sectionIndex: 3 });
    render(<App />);
    await userEvent.click(await screen.findByTestId('lying-reveal'));
    await userEvent.click(screen.getByTestId('lying-automatic'));
    const detail = screen.getByTestId('lying-detail');
    const p = lyingPathways.find((x) => x.id === 'automatic')!;
    expect(detail).toHaveTextContent(p.thought);
    for (let i = 0; i < 4; i++) await userEvent.click(within(detail).getByTestId('lying-next-facet'));
    expect(detail).toHaveTextContent(p.alternative);
    expect(sceneProps().bubble).toEqual({ text: p.alternative, kind: 'speech' });
  });

  it('taking section: selecting a pathway drives the 3D animation', async () => {
    usePresentation.setState({ started: true, sectionIndex: 4 });
    render(<App />);
    await userEvent.click(await screen.findByTestId('taking-walk-away'));
    expect(screen.getByTestId('taking-detail')).toHaveTextContent('להתרחק ולחזור אחר כך');
    expect(sceneProps().animation).toBe('walkAway');
  });

  it('pause section: steps and if-then builder work, and nothing is saved', async () => {
    usePresentation.setState({ started: true, sectionIndex: 5 });
    render(<App />);
    await userEvent.click(await screen.findByTestId('pause-next'));
    await waitFor(() => expect(screen.getByTestId('pause-step-card')).toHaveTextContent('2. לעצור'));
    expect(sceneProps().active).toBe(1);
    await userEvent.click(screen.getByTestId('tab-plan'));
    await userEvent.click(screen.getByRole('button', { name: 'אני מרגישה כעס עולה' }));
    await userEvent.click(screen.getByRole('button', { name: 'אתרחק לכמה דקות' }));
    expect(screen.getByTestId('plan-result')).toHaveTextContent('אם אני מרגישה כעס עולה, אז אתרחק לכמה דקות.');
    expect(localStorage.length).toBe(0);
  });

  it('opens the references drawer from a citation', async () => {
    usePresentation.setState({ started: true });
    render(<App />);
    await userEvent.click((await screen.findAllByRole('button', { name: /מקור: Faraone/ }))[0]);
    expect(await screen.findByRole('dialog', { name: 'מקורות מדעיים' })).toBeInTheDocument();
  });
});
