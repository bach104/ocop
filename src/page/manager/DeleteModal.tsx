import React from 'react';

interface DeleteModalProps {
  onCancel: () => void;
  onConfirm: () => void;
  loading: boolean;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ onCancel, onConfirm, loading }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50">
      <div className="bg-white rounded-lg md:rounded-xl shadow-2xl w-full max-w-md">
        <div className="px-4 md:px-6 py-3 md:py-4 border-b">
          <h3 className="text-base md:text-lg font-semibold text-gray-800">Xác nhận xóa</h3>
        </div>
        
        <div className="p-4 md:p-6">
          <div className="flex items-center mb-4">
            <div className="mr-3 p-2 bg-red-100 rounded-full">
              <i className="ri-error-warning-line text-lg md:text-xl text-red-600"></i>
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm md:text-base">Bạn có chắc chắn muốn xóa địa điểm này?</p>
              <p className="text-xs md:text-sm text-gray-500 mt-1">Hành động này không thể hoàn tác.</p>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onCancel}
              className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm md:text-base"
            >
              <i className="ri-close-line mr-1"></i>
              Không
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="px-3 md:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 text-sm md:text-base"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                  Đang xóa...
                </>
              ) : (
                <>
                  <i className="ri-check-line mr-1"></i>
                  Có, xóa ngay
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;