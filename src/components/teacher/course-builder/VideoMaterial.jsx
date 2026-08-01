import { useState } from 'react';
import { AlertCircle, Maximize2, Video } from 'lucide-react';
import { extractEmbedUrl } from '../../../data/teacher/courseStore';

const VIDEO_PRESETS = [
  { label: 'Khan Academy · Intro to functions', url: 'https://www.youtube.com/embed/d3Qc2KjWXcY' },
  { label: 'Khan Academy · Functions as relationships', url: 'https://www.youtube.com/embed/7DAnDRfK_8s' },
  { label: 'Math is Fun · Graphing linear equations', url: 'https://www.youtube.com/embed/A1YQ1p1J5iI' },
  { label: 'Crash Course · Quadratic functions', url: 'https://www.youtube.com/embed/GHjo-eG0Rf0' },
  { label: 'YouTube · What is a function?', url: 'https://www.youtube.com/embed/VUtJ7F4qFmU' },
];

export default function VideoMaterial({ value, onChange, embedAs = 'iframe' }) {
  const video = value || { title: '', embedUrl: '' };
  const embed = extractEmbedUrl(video.embedUrl);
  const [fullscreen, setFullscreen] = useState(false);

  const pickPreset = (url) => {
    onChange({ ...video, embedUrl: url });
  };

  return (
    <div className="video-material">
      <div className="form-field">
        <label className="form-label">Video Title</label>
        <input
          className="input"
          placeholder="e.g. Introduction to Functions"
          value={video.title || ''}
          onChange={(e) => onChange({ ...video, title: e.target.value })}
        />
      </div>
      <div className="form-field mt-12">
        <label className="form-label">Sample videos</label>
        <div className="video-presets flex gap-8 wrap">
          {VIDEO_PRESETS.map((p) => (
            <button
              key={p.url}
              type="button"
              className="btn btn-ghost btn-sm"
              title={p.label}
              onClick={() => pickPreset(p.url)}
            >
              <Video size={14} /> {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="form-field mt-12">
        <label className="form-label">Embed URL or iframe code</label>
        <textarea
          className="input"
          rows={3}
          placeholder={'Paste a https video URL or an <iframe …> embed code from YouTube / Vimeo'}
          value={video.embedUrl || ''}
          onChange={(e) => onChange({ ...video, embedUrl: e.target.value })}
        />
        {!embed && (
          <div className="flex items-center gap-8 mt-8">
            <AlertCircle size={14} color="var(--danger)" />
            <span className="tiny" style={{ color: 'var(--danger)' }}>
              Provide a valid embed URL or iframe code to preview the video.
            </span>
          </div>
        )}
      </div>

      {embed ? (
        <div className={`video-frame mt-12 ${fullscreen ? 'fullscreen' : ''}`}>
          <iframe
            src={embed}
            title={video.title || 'Video preview'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
          <div className="video-frame-tools">
            <span className="badge badge-warn">Frontend preview only</span>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => setFullscreen((f) => !f)}
              title={fullscreen ? 'Exit fullscreen preview' : 'Fullscreen preview'}
            >
              <Maximize2 size={14} /> {fullscreen ? 'Exit preview' : 'Fullscreen'}
            </button>
          </div>
        </div>
      ) : (
        <div className="video-placeholder mt-12">
          <span className="muted">16:9 video preview will appear here</span>
        </div>
      )}
    </div>
  );
}
