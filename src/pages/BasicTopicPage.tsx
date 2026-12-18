import { useParams } from 'react-router-dom';
import CallNumberTopic from '../basics/CallNumberTopic';
import HangulPartsTopic from '../basics/HangulPartsTopic';
import KdcTopic from '../basics/KdcTopic';
import OrderTopic from '../basics/OrderTopic';
import BackLink from '../components/BackLink';
import IconTileView from '../components/IconTileView';
import { BASIC_TOPICS, type BasicTopic } from '../data/menu';
import NotFoundPage from './NotFoundPage';

function TopicBody({ topic, next }: { topic: BasicTopic; next?: BasicTopic }) {
  switch (topic.id) {
    case 'call-number':
      return <CallNumberTopic next={next} />;
    case 'kdc':
      return <KdcTopic next={next} />;
    case 'hangul-parts':
      return <HangulPartsTopic next={next} />;
    case 'consonant-order':
      return <OrderTopic kind="consonant" next={next} />;
    case 'vowel-order':
      return <OrderTopic kind="vowel" next={next} />;
    case 'upper-order':
      return <OrderTopic kind="upper" next={next} />;
    case 'lower-order':
      return <OrderTopic kind="lower" next={next} />;
    default:
      return null;
  }
}

export default function BasicTopicPage() {
  const { topicId } = useParams();
  const index = BASIC_TOPICS.findIndex((t) => t.id === topicId);
  if (index < 0) return <NotFoundPage />;

  const topic = BASIC_TOPICS[index];
  const next = BASIC_TOPICS[index + 1];

  return (
    <section className="page">
      <BackLink to="/basics" label="항목 목록" />

      <div className="title-row">
        <IconTileView tile={topic} />
        <div>
          <p className="step-label">
            {index + 1} / {BASIC_TOPICS.length}
          </p>
          <h1 className="page-title">{topic.title}</h1>
        </div>
      </div>

      {/* key: 다른 항목으로 넘어가면 처음(지식탐험)부터 */}
      <TopicBody key={topic.id} topic={topic} next={next} />
    </section>
  );
}
