import { ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { cropPhoto, PHOTO_ASPECT } from '../lib/image';
import { Modal } from './Modal';

interface Props {
  /** Image to crop (already scaled down for responsiveness). */
  src: string;
  onDone: (croppedSrc: string) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

/** Modal for framing a staff photo to the badge's portrait shape. */
export function PhotoCropDialog({ src, onDone, onCancel, onError }: Props) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  const apply = async () => {
    if (!area) return;
    setBusy(true);
    try {
      onDone(await cropPhoto(src, area));
    } catch {
      onError('Could not crop photo');
      setBusy(false);
    }
  };

  return (
    <Modal label="Crop photo" className="crop-dialog" onClose={onCancel}>
      <h2 className="dialog-title">Position the photo</h2>
      <p className="dialog-hint">Drag to move, scroll or use the slider to zoom.</p>
      <div className="crop-area">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={PHOTO_ASPECT}
          minZoom={1}
          maxZoom={4}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>
      <label className="crop-zoom">
        <ZoomOut size={16} aria-hidden="true" />
        <input
          type="range"
          min={1}
          max={4}
          step={0.05}
          value={zoom}
          aria-label="Zoom"
          onChange={(e) => setZoom(Number(e.target.value))}
        />
        <ZoomIn size={16} aria-hidden="true" />
      </label>
      <div className="dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" onClick={apply} disabled={!area || busy}>
          {busy ? 'Cropping…' : 'Use photo'}
        </button>
      </div>
    </Modal>
  );
}
