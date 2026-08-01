import { useRef } from 'react';
import { FileText, Image as ImageIcon, Upload } from 'lucide-react';

export default function FileMaterial({ value, onChange }) {
  const file = value || { fileName: '', fileType: '', previewUrl: '' };
  const inputRef = useRef(null);

  const pick = (e) => {
    const selected = e.target.files && e.target.files[0];
    if (!selected) return;
    let previewUrl = '';
    try {
      previewUrl = URL.createObjectURL(selected);
    } catch {
      previewUrl = '';
    }
    onChange({ fileName: selected.name, fileType: selected.type, previewUrl });
    e.target.value = '';
  };

  const isImage = (file.fileType || '').startsWith('image/');

  return (
    <div className="file-material">
      <input ref={inputRef} type="file" accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt" hidden onChange={pick} />

      {!file.fileName ? (
        <button className="file-drop" onClick={() => inputRef.current && inputRef.current.click()}>
          <Upload size={22} />
          <span className="semibold small">Choose an image or file</span>
          <span className="tiny muted">Images and PDFs get a frontend preview</span>
        </button>
      ) : (
        <div className="file-preview">
          <div className="file-preview-main">
            {isImage && file.previewUrl ? (
              <img src={file.previewUrl} alt={file.fileName} className="file-image" />
            ) : (
              <div className="file-card">
                <div className="file-card-icon">
                  {file.fileType === 'application/pdf' ? <FileText size={26} /> : <ImageIcon size={26} />}
                </div>
                <div className="file-card-meta">
                  <div className="semibold small">{file.fileName}</div>
                  <div className="tiny muted">{file.fileType || 'File'}</div>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-10 mt-12">
            <button className="btn btn-secondary btn-sm" onClick={() => inputRef.current && inputRef.current.click()}>
              <Upload size={14} /> Replace
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onChange({ fileName: '', fileType: '', previewUrl: '' })}
            >
              Remove
            </button>
          </div>
        </div>
      )}

      <div className="file-notice tiny muted mt-8">
        Frontend preview only — server upload will be connected later. Object URLs shown here are
        temporary and will not survive a page reload.
      </div>
    </div>
  );
}
