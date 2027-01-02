/** Shows a spinner while a screen's code loads, and a retry if it cannot be loaded. */
import { Component, Suspense, type ReactNode } from 'react';
import { t } from '../../i18n';
import { ErrorState } from './ErrorState';
import { LoadingState } from './Loading';

interface Props {
  children: ReactNode;
  /** a change (usually the address) clears a shown error */
  resetKey?: string;
}

class Catch extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="p-5">
        <ErrorState message={t('This screen could not load. Check your connection and try again.')} onRetry={() => window.location.reload()} />
      </div>
    );
  }
}

export function LazyBoundary({ children, resetKey }: Props) {
  return (
    <Catch resetKey={resetKey}>
      <Suspense fallback={<LoadingState />}>{children}</Suspense>
    </Catch>
  );
}
