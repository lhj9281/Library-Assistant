import { Link } from 'react-router-dom';

export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="btn btn-ghost back-link">
      <span aria-hidden="true">←</span> {label}
    </Link>
  );
}
