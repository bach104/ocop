import React from 'react';

interface ErrorNotificationProps {
  error: string | null;
  onClose: () => void;
}

const ErrorNotification: React.FC<ErrorNotificationProps> = ({ error, onClose }) => {
  if (!error) return null;

  return (
    <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:top-4 md:w-96 z-50">
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-lg">
        <div className="flex">
          <div className="flex-shrink-0">
            <i className="ri-error-warning-line text-red-500"></i>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
          <div className="ml-auto pl-3">
            <button
              onClick={onClose}
              className="text-red-700 hover:text-red-900"
            >
              <i className="ri-close-line"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorNotification;