import { TriangleAlert } from 'lucide-react';
import { Modal } from './Modal';

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

interface Props {
  request: ConfirmRequest;
  onClose: () => void;
}

export function ConfirmDialog({ request, onClose }: Props) {
  return (
    <Modal label={request.title} className="confirm-dialog" onClose={onClose}>
      <div className="confirm-head">
        <span className="confirm-icon" aria-hidden="true">
          <TriangleAlert size={20} />
        </span>
        <h2>{request.title}</h2>
      </div>
      <p className="confirm-message">{request.message}</p>
      <div className="dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose} autoFocus>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => {
            request.onConfirm();
            onClose();
          }}
        >
          {request.confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
