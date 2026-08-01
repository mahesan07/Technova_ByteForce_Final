import { useId } from 'react';
import { FileText, MonitorPlay, Sigma, Image, Shapes } from 'lucide-react';
import GraphMaterialViewer from './GraphMaterialViewer';
import GeometryMaterialViewer from './GeometryMaterialViewer';

function NotesBlocks({ blocks, boardId }) {
  if (!blocks || blocks.length === 0) {
    return <p className="muted">No notes added yet.</p>;
  }
  return (
    <div className="notes-view">
      {blocks.map((block, i) => {
        if (block.kind === 'h2') {
          return <h3 key={i} className="notes-h2">{block.text}</h3>;
        }
        if (block.kind === 'p') {
          return <p key={i} className="notes-p">{block.text}</p>;
        }
        if (block.kind === 'ul') {
          return <li key={i} className="notes-li">{block.text}</li>;
        }
        if (block.kind === 'ol') {
          return <li key={i} className="notes-ol">{block.text}</li>;
        }
        if (block.kind === 'formula') {
          return (
            <div key={i} className="formula-box">
              {block.text.split('\n').map((line, li) => (
                <div key={li} className="formula-line">{line}</div>
              ))}
            </div>
          );
        }
        if (block.kind === 'graph') {
          return <GraphMaterialViewer key={i} settings={block.graphSettings} boardId={`${boardId}-blk-${i}`} />;
        }
        if (block.kind === 'geometry') {
          return <GeometryMaterialViewer key={i} geometry={block.geometry} boardId={`${boardId}-blk-${i}`} />;
        }
        return null;
      })}
    </div>
  );
}

export default function MaterialViewer({ material, boardId }) {
  const fallbackId = useId().replace(/:/g, '');
  const id = boardId || `${fallbackId}-${material.id}`;

  if (!material) {
    return <p className="muted">No material selected.</p>;
  }

  if (material.type === 'notes') {
    return (
      <div className="material-view">
        <div className="material-view-icon"><FileText size={20} /></div>
        <NotesBlocks blocks={material.blocks} boardId={id} />
      </div>
    );
  }

  if (material.type === 'formula') {
    const text = material.formula?.text || material.text || '';
    return (
      <div className="material-view">
        <div className="material-view-icon"><Sigma size={20} /></div>
        <div className="formula-box formula-box-lg">
          {text.split('\n').map((line, i) => (
            <div key={i} className="formula-line">{line}</div>
          ))}
        </div>
      </div>
    );
  }

  if (material.type === 'graph') {
    return (
      <div className="material-view">
        <div className="material-view-icon"><Shapes size={20} /></div>
        <GraphMaterialViewer settings={material.graphSettings} boardId={id} />
      </div>
    );
  }

  if (material.type === 'geometry') {
    return (
      <div className="material-view">
        <div className="material-view-icon"><Shapes size={20} /></div>
        <GeometryMaterialViewer geometry={material.geometry} boardId={id} />
      </div>
    );
  }

  if (material.type === 'video') {
    const url = material.video?.embedUrl || '';
    return (
      <div className="material-view">
        <div className="material-view-icon"><MonitorPlay size={20} /></div>
        {url ? (
          <div className="video-embed">
            <iframe
              src={url}
              title={material.video?.title || material.title || 'Lesson video'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        ) : (
          <p className="muted">This video has not been added yet.</p>
        )}
      </div>
    );
  }

  if (material.type === 'file') {
    const file = material.file || {};
    const preview = file.previewUrl || '';
    return (
      <div className="material-view">
        <div className="material-view-icon"><Image size={20} /></div>
        {preview ? (
          <div className="file-preview">
            <img src={preview} alt={file.fileName || 'Course material'} />
          </div>
        ) : (
          <div className="card file-placeholder">
            <Image size={26} color="var(--text-faint)" />
            <div className="semibold small mt-8">{file.fileName || 'Course file'}</div>
            <p className="tiny muted mt-8">
              This file will be downloadable once the teacher uploads it to the storage backend.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="material-view">
      <p className="muted">This material type isn't supported yet.</p>
    </div>
  );
}
