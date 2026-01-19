import React from 'react';

interface LocationTableProps {
  locations: any[];
  loading: boolean;
  onEdit: (location: any) => void;
  onDelete: (id: string) => void;
}

const LocationTable: React.FC<LocationTableProps> = ({ locations, loading, onEdit, onDelete }) => {
  const getBadgeClass = (category: string) => {
    switch (category) {
      case 'Chè OCOP':
        return 'bg-green-100 text-green-800';
      case 'Cây ăn quả':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rau an toàn':
        return 'bg-blue-100 text-blue-800';
      case 'Cây công nghiệp':
        return 'bg-purple-100 text-purple-800';
      case 'Chăn nuôi':
        return 'bg-red-100 text-red-800';
      case 'Nông sản chế biến':
        return 'bg-indigo-100 text-indigo-800';
      case 'Thực phẩm sạch':
        return 'bg-teal-100 text-teal-800';
      case 'Nông sản truyền thống':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tên địa điểm
            </th>
            <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Nhóm sản phẩm
            </th>
            <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Địa chỉ
            </th>
            <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Xếp hạng
            </th>
            <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Liên hệ
            </th>
            <th className="px-4 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {locations.map((location) => (
            <tr key={location._id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="h-10 w-10 flex-shrink-0">
                    <img
                      className="h-10 w-10 rounded-lg object-cover"
                      src={location.image || `https://picsum.photos/seed/${location._id}/40/40`}
                      alt={location.ten}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${location._id}/40/40`;
                      }}
                    />
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium text-gray-900">
                      {location.ten}
                    </div>
                    <div className="text-sm text-gray-500">
                      {location.huyen}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getBadgeClass(location.nhomSanPham)}`}>
                  {location.nhomSanPham}
                </span>
              </td>
              <td className="px-4 lg:px-6 py-4">
                <div className="text-sm text-gray-900">{location.diaChi}</div>
                <div className="text-sm text-gray-500">{location.gioMoCua}</div>
              </td>
              <td className="px-4 lg:px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex text-yellow-400">
                    {(() => {
                      const stars = parseInt(location.xepHang);
                      return '★'.repeat(stars) + '☆'.repeat(5 - stars);
                    })()}
                  </div>
                  <span className="ml-2 text-sm text-gray-500">{location.xepHang}</span>
                </div>
              </td>
              <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div className="truncate max-w-[120px] lg:max-w-[150px]">{location.lienHe}</div>
                <div className="font-medium">{location.soDienThoai}</div>
              </td>
              <td className="px-4 lg:px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-3">
                  <button
                    onClick={() => onEdit(location)}
                    disabled={loading}
                    className="text-blue-600 hover:text-blue-900 flex items-center transition-colors disabled:opacity-50"
                  >
                    <i className="ri-edit-line mr-1"></i>
                    Sửa
                  </button>
                  <button
                    onClick={() => onDelete(location._id)}
                    disabled={loading}
                    className="text-red-600 hover:text-red-900 flex items-center transition-colors disabled:opacity-50"
                  >
                    <i className="ri-delete-bin-line mr-1"></i>
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LocationTable;