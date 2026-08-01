import { Outlet } from 'react-router-dom';
import TeacherHeader from '../components/TeacherHeader';

export default function TeacherLayout() {
  return (
    <div className="app-shell">
      <TeacherHeader />
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}
