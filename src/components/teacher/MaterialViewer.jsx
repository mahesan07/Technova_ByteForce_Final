import { Video, File } from 'lucide-react';
import { materialTypeLabel, extractEmbedUrl } from '../../data/teacher/courseStore';

function renderInline(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g);
  return tokens.map((token, i) => {
    if (!token) return null;
    if (token.startsWith('**') && token.endsWith('**')) return <strong key={i}>{token.slice(2, -2)}</strong>;
    if (token.startsWith('__') && token.endsWith('__')) return <u key={i}>{token.slice(2, -2)}</u>;
    if (token.startsWith('*') && token.endsWith('*')) return <em key={i}>{token.slice(1, -1)}</em>;
    return <span key={i}>{token}</span>;
  });
}

function NoteBlock({ block }) {
  if (block.kind === 'h2') return <h3 className="mv-note-h2">{renderInline(block.text)}</h3>;
  if (block.kind === 'ul') return <div className="mv-note-li">{renderInline(block.text)}</div>;
  if (block.kind === 'ol') return <div className="mv-note-li mv-note-ol">{renderInline(block.text)}</div>;
  if (block.kind === 'formula') return <div className="mv-note-formula">{block.text}</div>;
  if (block.kind === 'graph') return <GraphSummary title={block.graphSettings?.title} equation={block.graphSettings?.equation} />;
  if (block.kind === 'geometry') return <GeometrySummary shapes={block.geometry?.shapes || []} />;
  if ((block.text || '').trim()) return <div className="mv-note-p">{renderInline(block.text)}</div>;
  return null;
}

function GraphSummary({ title, equation }) {
  return (
    <div className="mv-embed mv-embed-graph">
      <span className="mv-embed-chip">Interactive graph</span>
      {title && <div className="semibold small">{title}</div>}
      <div className="mv-equation">y = {equation?.replace(/^y\s*=\s*/, '') || 'x'}</div>
    </div>
  );
}

function GeometrySummary({ shapes }) {
  return (
    <div className="mv-embed mv-embed-geom">
      <span className="mv-embed-chip">Interactive geometry</span>
      <div className="tiny muted">{shapes.length} shape{shapes.length === 1 ? '' : 's'} on workspace</div>
    </div>
  );
}

export default function MaterialViewer({ material }) {
  const type = material?.type;
  const title = material?.title;

  let body = null;
  if (type === 'notes') {
    body = (
      <div className="mv-notes">
        {(material.blocks || []).map((block, i) => (
          <NoteBlock key={block.id ?? i} block={block} />
        ))}
      </div>
    );
  } else if (type === 'graph') {
    body = <GraphSummary title={title} equation={material.graphSettings?.equation} />;
  } else if (type === 'geometry') {
    body = <GeometrySummary shapes={material.geometry?.shapes || []} />;
  } else if (type === 'formula') {
    body = <div className="mv-note-formula">{material.formula?.text}</div>;
  } else if (type === 'video') {
    const src = extractEmbedUrl(material.video?.embedUrl);
    body = src ? (
      <div className="mv-video-frame">
        <iframe
          title={material.video?.title || 'Video'}
          src={src}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    ) : (
      <div className="mv-embed">
        <Video size={16} />
        <span className="tiny muted">Video embed unavailable.</span>
      </div>
    );
  } else if (type === 'file') {
    body = (
      <div className="mv-embed">
        <File size={16} />
        <div>
          <div className="small semibold">{material.file?.fileName || 'Untitled file'}</div>
          <div className="tiny muted">{material.file?.fileType || 'Image / file'}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mv-item">
      <div className="mv-item-head">
        <span className="badge badge-purple">{materialTypeLabel(type)}</span>
        {title && <span className="small semibold">{title}</span>}
      </div>
      <div className="mv-item-body">{body || <span className="tiny muted">Empty material.</span>}</div>
    </div>
  );
}
