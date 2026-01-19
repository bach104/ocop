import React from 'react';

interface LocationListProps {
  locations: any[];
  loading: boolean;
  onEdit: (location: any) => void;
  onDelete: (id: string) => void;
}

const LocationList: React.FC<LocationListProps> = ({ locations, loading, onEdit, onDelete }) => {
  const getBadgeClass = (category: string) => {
    switch (category) {
      case 'Chè OCOP':
        return 'bg-green-100 text-green-800';
      case 'Cây ăn quả':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="md:hidden">
      <div className="divide-y divide-gray-200">
        {locations.map((location) => (
          <div key={location._id} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <img
                  className="h-12 w-12 rounded-lg object-cover"
                  src={location.image || `https://picsum.photos/seed/${location._id}/48/48`}
                  alt={location.ten}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${location._id}/48/48`;
                  }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {location.ten}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">{location.huyen}</p>
                  </div>
                  <div className="flex space-x-2 ml-2">
                    <button
                      onClick={() => onEdit(location)}
                      disabled={loading}
                      className="p-1 text-blue-600 hover:text-blue-900 disabled:opacity-50"
                      title="Sửa"
                    >
                      <i className="ri-edit-line text-lg"></i>
                    </button>
                    <button
                      onClick={() => onDelete(location._id)}
                      disabled={loading}
                      className="p-1 text-red-600 hover:text-red-900 disabled:opacity-50"
                      title="Xóa"
                    >
                      <i className="ri-delete-bin-line text-lg"></i>
                    </button>
                  </div>
                </div>
                
                <div className="mt-2">
                  <span className={`px-2 py-0.5 inline-flex text-xs font-semibold rounded-full ${getBadgeClass(location.nhomSanPham)}`}>
                    {location.nhomSanPham}
                  </span>
                </div>
                
                <div className="mt-2 text-xs text-gray-600">
                  <div className="truncate">{location.diaChi}</div>
                  <div className="flex items-center mt-1">
                    <div className="flex text-yellow-400 mr-2">
                      {(() => {
                        const stars = parseInt(location.xepHang);
                        return '★'.repeat(stars) + '☆'.repeat(5 - stars);
                      })()}
                    </div>
                    <span>{location.xepHang}</span>
                  </div>
                  {location.soDienThoai && (
                    <div className="mt-1 font-medium">{location.soDienThoai}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LocationList;