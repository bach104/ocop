import React, { useState } from 'react';
import { useAppDispatch } from '../../redux/hooks';
import { createLocation, updateLocation } from '../../redux/features/locations/locationAPI';
interface LocationFormProps {
  location: any;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
}

const LocationForm: React.FC<LocationFormProps> = ({ location, onClose, onSubmit, loading }) => {
  const dispatch = useAppDispatch();
  const [formData, setFormData] = useState(location);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: name === 'lat' || name === 'lng' ? parseFloat(value) || 0 : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const locationData = {
        ten: formData.ten,
        nhomSanPham: formData.nhomSanPham,
        sanPhamTieuBieu: formData.sanPhamTieuBieu || '',
        diaChi: formData.diaChi,
        lat: formData.lat,
        lng: formData.lng,
        lienHe: formData.lienHe || '',
        soDienThoai: formData.soDienThoai || '',
        gioMoCua: formData.gioMoCua,
        xepHang: formData.xepHang,
        image: formData.image || 'https://picsum.photos/seed/location/600/400',
        huyen: formData.huyen,
      };

      let result;
      if (formData._id) {
        result = await dispatch(updateLocation({ 
          id: formData._id, 
          data: locationData 
        }));
      } else {
        result = await dispatch(createLocation(locationData));
      }

      if (result.meta.requestStatus === 'fulfilled') {
        alert(formData._id ? 'Cập nhật địa điểm thành công!' : 'Thêm địa điểm thành công!');
        onClose();
      } else {
        const errorMsg = (result.payload as any)?.message || 'Lỗi không xác định';
        alert(`Lỗi: ${errorMsg}`);
      }
    } catch (error: any) {
      console.error('Submit error:', error);
      alert('Đã xảy ra lỗi: ' + (error.message || 'Lỗi không xác định'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white rounded-lg md:rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-4 md:px-6 py-3 md:py-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-base md:text-lg font-semibold">
            {formData._id ? 'Chỉnh sửa địa điểm' : 'Thêm địa điểm mới'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <i className="ri-close-line text-xl md:text-2xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-3 md:p-6 space-y-3 md:space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên địa điểm *
              </label>
              <input
                type="text"
                name="ten"
                required
                value={formData.ten}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="Nhập tên địa điểm"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nhóm sản phẩm *
              </label>
              <select
                name="nhomSanPham"
                value={formData.nhomSanPham}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
              >
                <option value="Chè OCOP">Chè OCOP</option>
                <option value="Cây ăn quả">Cây ăn quả</option>
                <option value="Rau an toàn">Rau an toàn</option>
                <option value="Cây công nghiệp">Cây công nghiệp</option>
                <option value="Chăn nuôi">Chăn nuôi</option>
                <option value="Nông sản chế biến">Nông sản chế biến</option>
                <option value="Thực phẩm sạch">Thực phẩm sạch</option>
                <option value="Nông sản truyền thống">Nông sản truyền thống</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sản phẩm tiêu biểu
              </label>
              <input
                type="text"
                name="sanPhamTieuBieu"
                value={formData.sanPhamTieuBieu}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="Nhập sản phẩm tiêu biểu"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Xếp hạng *
              </label>
              <select
                name="xepHang"
                value={formData.xepHang}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
              >
                <option value="5 sao">5 sao</option>
                <option value="4 sao">4 sao</option>
                <option value="3 sao">3 sao</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Địa chỉ *
            </label>
            <input
              type="text"
              name="diaChi"
              required
              value={formData.diaChi}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
              placeholder="Nhập địa chỉ chi tiết"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email liên hệ
              </label>
              <input
                type="email"
                name="lienHe"
                value={formData.lienHe}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="example@gmail.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số điện thoại
              </label>
              <input
                type="tel"
                name="soDienThoai"
                value={formData.soDienThoai}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="0208 3858 112"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Giờ mở cửa *
              </label>
              <input
                type="text"
                name="gioMoCua"
                required
                value={formData.gioMoCua}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="08:00 – 17:00"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vĩ độ *
              </label>
              <input
                type="number"
                step="0.001"
                name="lat"
                required
                value={formData.lat}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="21.545"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kinh độ *
              </label>
              <input
                type="number"
                step="0.001"
                name="lng"
                required
                value={formData.lng}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
                placeholder="105.785"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Huyện/TP *
              </label>
              <select
                name="huyen"
                value={formData.huyen}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
              >
                <option value="">Chọn huyện/TP</option>
                <option value="tp-thai-nguyen">TP. Thái Nguyên</option>
                <option value="dai-tu">Huyện Đại Từ</option>
                <option value="dinh-hoa">Huyện Định Hóa</option>
                <option value="dong-hy">Huyện Đồng Hỷ</option>
                <option value="phu-binh">Huyện Phú Bình</option>
                <option value="phu-luong">Huyện Phú Lương</option>
                <option value="pho-yen">Huyện Phổ Yên</option>
                <option value="song-cong">Thành phố Sông Công</option>
              </select>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL hình ảnh
            </label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm md:text-base"
              placeholder="https://picsum.photos/seed/location/600/400"
            />
            <p className="mt-1 text-xs text-gray-500">
              Để trống để sử dụng ảnh mặc định
            </p>
          </div>
          
          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors text-sm md:text-base"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-3 md:px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2 inline-block"></div>
                  Đang xử lý...
                </>
              ) : formData._id ? (
                <>
                  <i className="ri-save-line mr-1"></i>
                  Cập nhật
                </>
              ) : (
                <>
                  <i className="ri-add-line mr-1"></i>
                  Thêm mới
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LocationForm;