import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="page">
      <h1 className="page-title">화면을 찾을 수 없어요</h1>
      <Link to="/" className="btn btn-primary">
        첫 화면으로
      </Link>
    </section>
  );
}
