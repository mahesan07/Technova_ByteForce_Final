import { Component } from 'react';
import { AlertTriangle, RotateCcw, LayoutDashboard } from 'lucide-react';

export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="app-shell">
        <main className="page-content">
          <div className="page-shell" style={{ maxWidth: 680 }}>
            <div className="card card-pad" style={{ textAlign: 'center', padding: '48px 32px' }}>
              <div className="stat-icon orange" style={{ width: 72, height: 72, borderRadius: 22, margin: '0 auto 16px' }}>
                <AlertTriangle size={32} />
              </div>
              <h1 className="page-title" style={{ fontSize: 24 }}>Something went wrong</h1>
              <p className="muted mt-8" style={{ maxWidth: 460, margin: '12px auto 0' }}>
                This page hit an unexpected error. Please try reloading, or head back to your
                dashboard and try again.
              </p>
              <div className="btn-group mt-24" style={{ justifyContent: 'center' }}>
                <ButtonPrimary onClick={() => window.location.reload()}>
                  <RotateCcw size={16} /> Reload page
                </ButtonPrimary>
                <a className="btn btn-secondary" href="/student/dashboard">
                  <LayoutDashboard size={16} /> Back to Dashboard
                </a>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }
}

function ButtonPrimary({ onClick, children }) {
  return (
    <button className="btn btn-primary" onClick={onClick}>
      {children}
    </button>
  );
}
