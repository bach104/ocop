import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations: any[];
}

interface PieChartData {
  name: string;
  value: number;
  percentage: number;
  [key: string]: any;
}

const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, locations }) => {
  if (!isOpen) return null;

  // Tính toán thống kê xếp hạng
  const ratingStats = {
    '5 sao': locations.filter((l: any) => l.xepHang === '5 sao').length,
    '4 sao': locations.filter((l: any) => l.xepHang === '4 sao').length,
    '3 sao': locations.filter((l: any) => l.xepHang === '3 sao').length,
    '2 sao': locations.filter((l: any) => l.xepHang === '2 sao').length,
    '1 sao': locations.filter((l: any) => l.xepHang === '1 sao').length,
  };

  // Tính toán thống kê nhóm sản phẩm
  const productGroups = locations.reduce((acc: Record<string, number>, location: any) => {
    const group = location.nhomSanPham || 'Khác';
    acc[group] = (acc[group] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Chuyển đổi sang dữ liệu cho biểu đồ
  const pieChartData: PieChartData[] = Object.entries(productGroups).map(([name, value]) => ({
    name,
    value: value as number,
    percentage: locations.length > 0 ? Math.round(((value as number) / locations.length) * 100) : 0
  }));

  // Màu sắc cho biểu đồ
  const COLORS = [
    '#0088FE', '#00C49F', '#FFBB28', '#FF8042', 
    '#8884d8', '#82ca9d', '#ffc658', '#8dd1e1',
    '#a4de6c', '#d0ed57', '#ffc658', '#ff7300'
  ];

  // Tìm nhóm sản phẩm phổ biến nhất
  const mostPopularGroup = Object.entries(productGroups).sort((a, b) => (b[1] as number) - (a[1] as number))[0];

  // Hàm parse xếp hạng an toàn
  const parseRating = (rating: string): number => {
    if (!rating) return 0;
    const match = rating.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  };

  // Tính điểm trung bình an toàn
  const calculateAverageRating = (): number => {
    if (locations.length === 0) return 0;
    const total = locations.reduce((sum: number, loc: any) => {
      const rating = parseRating(loc.xepHang);
      return sum + (isNaN(rating) ? 0 : rating);
    }, 0);
    return Math.round((total / locations.length) * 10) / 10;
  };

  // Hàm hiển thị sao
  const renderStars = (ratingText: string) => {
    const starCount = parseRating(ratingText);
    const stars = Math.max(0, Math.min(5, starCount));
    const emptyStars = Math.max(0, 5 - stars);
    return (
      <>
        {'★'.repeat(stars)}
        {'☆'.repeat(emptyStars)}
      </>
    );
  };

  // Tính phần trăm
  const calculatePercentage = (count: number): number => {
    return locations.length > 0 ? Math.round((count / locations.length) * 100) : 0;
  };

  // Helper function để ép kiểu an toàn
  const getCount = (value: any): number => {
    return typeof value === 'number' ? value : Number(value) || 0;
  };

  // Chuyển đổi tooltip cho recharts
  const formatTooltip = (value: any, name: string, props: any) => {
    const numValue = typeof value === 'number' ? value : Number(value) || 0;
    return [`${numValue} địa điểm`, 'Số lượng'];
  };

  const formatLabel = (label: string) => {
    return `Nhóm: ${label}`;
  };

  // Sắp xếp product groups
  const sortedProductGroups = Object.entries(productGroups)
    .sort((a, b) => getCount(b[1]) - getCount(a[1]))
    .map(([group, count], index) => ({
      group,
      count: getCount(count),
      index
    }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Thống kê chi tiết</h3>
            <p className="text-sm text-gray-600 mt-1">
              Tổng số địa điểm: <span className="font-semibold">{locations.length}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        <div className="p-6">
          {/* Phần thống kê xếp hạng */}
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <i className="ri-star-line text-yellow-500 mr-2"></i>
              Thống kê theo xếp hạng
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {Object.entries(ratingStats).map(([rating, count]) => {
                const countNum = getCount(count);
                return (
                  <div key={rating} className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-gray-800">
                      {countNum}
                    </div>
                    <div className="flex justify-center items-center mt-2">
                      <div className="flex text-yellow-400">
                        {renderStars(rating)}
                      </div>
                      <span className="ml-2 text-sm text-gray-600">{rating}</span>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {calculatePercentage(countNum)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Phần thống kê nhóm sản phẩm */}
          <div className="mb-8">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <i className="ri-pie-chart-line text-blue-500 mr-2"></i>
              Phân bổ theo nhóm sản phẩm
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Biểu đồ - ĐÃ SỬA: Thêm chiều cao cố định */}
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="h-[300px] md:h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry: any) => `${entry.name}: ${entry.percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={formatTooltip}
                        labelFormatter={formatLabel}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bảng chi tiết - ĐÃ SỬA: Block trên mobile, inline trên desktop */}
              <div className="flex flex-col">
                {/* Nhóm phổ biến nhất - Trên mobile sẽ là block, trên desktop vẫn inline với bảng */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
                  <div className="flex flex-col md:flex-row md:items-center">
                    <div className="p-3 bg-blue-100 rounded-lg mb-3 md:mb-0 md:mr-4 self-start">
                      <i className="ri-trophy-line text-2xl text-blue-600"></i>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Nhóm sản phẩm phổ biến nhất</p>
                      <p className="text-xl font-bold text-gray-800">
                        {mostPopularGroup ? mostPopularGroup[0] : 'Chưa có dữ liệu'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {mostPopularGroup ? `${getCount(mostPopularGroup[1])} địa điểm` : ''}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex-grow">
                  <div className="px-4 py-3 bg-gray-50 border-b">
                    <h5 className="font-medium text-gray-700">Chi tiết từng nhóm</h5>
                  </div>
                  <div className="divide-y divide-gray-200 max-h-64 overflow-y-auto">
                    {sortedProductGroups.map(({ group, count, index }) => {
                      const percentage = calculatePercentage(count);
                      return (
                        <div key={group} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center">
                              <div 
                                className="w-3 h-3 rounded-full mr-3"
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              ></div>
                              <span className="text-sm font-medium text-gray-700">{group}</span>
                            </div>
                            <div className="flex items-center">
                              <span className="font-bold text-gray-800 mr-3">{count}</span>
                              <span className="text-xs text-gray-500">
                                {percentage}%
                              </span>
                            </div>
                          </div>
                          <div className="mt-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="h-2 rounded-full"
                                style={{
                                  width: `${percentage}%`,
                                  backgroundColor: COLORS[index % COLORS.length]
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tóm tắt tổng quan */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <i className="ri-bar-chart-line text-green-600 mr-2"></i>
              Tổng quan
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800">{locations.length}</div>
                <div className="text-sm text-gray-600 mt-1">Tổng địa điểm</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800">
                  {Object.keys(productGroups).length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Nhóm sản phẩm</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-800">
                  {calculateAverageRating()}
                  <span className="text-lg text-gray-600"> / 5</span>
                </div>
                <div className="text-sm text-gray-600 mt-1">Điểm đánh giá trung bình</div>
              </div>
            </div>
          </div>

          {/* Nút xuất báo cáo */}
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => {
                alert('Tính năng xuất báo cáo sẽ được phát triển sau!');
              }}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center"
            >
              <i className="ri-download-line mr-2"></i>
              Xuất báo cáo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsModal;