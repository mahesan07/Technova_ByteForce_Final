import { Link } from 'react-router-dom';
import { SearchX, ArrowLeft, LayoutDashboard } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="page-shell" style={{ maxWidth: 720 }}>
      <div className="card card-pad" style={{ textAlign: 'center', padding: '64px 32px' }}>
        <div className="stat-icon orange" style={{ width: 76, height: 76, borderRadius: 24, margin: '0 auto 18px' }}>
          <SearchX size={34} />
        </div>
        <h1 className="page-title" style={{ fontSize: 40 }}>404</h1>
        <h2 className="card-title" style={{ fontSize: 20, marginTop: 8 }}>Page not found</h2>
        <p className="muted mt-8" style={{ maxWidth: 420, margin: '10px auto 0' }}>
          The page you are looking for does not exist or may have been moved. Check the address or
          head back to your dashboard.
        </p>
        <div className="btn-group mt-24" style={{ justifyContent: 'center' }}>
          <Link to="/student/dashboard" className="btn btn-primary">
            <LayoutDashboard size={16} /> Go to Dashboard
          </Link>
          <Link to="/student/learn" className="btn btn-secondary">
            <ArrowLeft size={16} /> Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
}
