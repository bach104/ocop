
import { Store, District } from './types';

export const DISTRICTS: District[] = [
  { id: 'all', name: 'Tất cả Quận/Huyện' },
  { id: 'tp-thai-nguyen', name: 'TP. Thái Nguyên' },
  { id: 'tp-song-cong', name: 'TP. Sông Công' },
  { id: 'tp-pho-yen', name: 'TP. Phổ Yên' },
  { id: 'dai-tu', name: 'Huyện Đại Từ' },
  { id: 'dinh-hoa', name: 'Huyện Định Hóa' },
  { id: 'dong-hy', name: 'Huyện Đồng Hỷ' },
  { id: 'phu-binh', name: 'Huyện Phú Bình' },
  { id: 'phu-luong', name: 'Huyện Phú Lương' },
  { id: 'vo-nhai', name: 'Huyện Võ Nhai' },
];

export const MOCK_STORES: Store[] = [
  {
    id: '1',
    ten: 'Hợp tác xã Chè Tân Cương',
    nhomSanPham: 'Chè OCOP',
    sanPhamTieuBieu: 'Chè xanh Tân Cương Special',
    diaChi: 'Xóm Hồng Thái II, Xã Tân Cương, TP. Thái Nguyên',
    lat: 21.545,
    lng: 105.785,
    lienHe: 'htxtancuong@gmail.com',
    soDienThoai: '0208 3858 112',
    gioMoCua: '08:00 – 17:00',
    xepHang: '5 sao',
    image: 'https://picsum.photos/seed/tea1/600/400',
    huyen: 'tp-thai-nguyen'
  },
  {
    id: '2',
    ten: 'HTX Miến Việt Cường',
    nhomSanPham: 'Nông sản chế biến',
    sanPhamTieuBieu: 'Miến dong Việt Cường',
    diaChi: 'Xóm Việt Cường, Xã Hóa Thượng, Huyện Đồng Hỷ',
    lat: 21.615,
    lng: 105.865,
    lienHe: 'mienvietcuong@gmail.com',
    soDienThoai: '0912 345 678',
    gioMoCua: '07:30 – 18:00',
    xepHang: '4 sao',
    image: 'https://picsum.photos/seed/noodle/600/400',
    huyen: 'dong-hy'
  },
  {
    id: '3',
    ten: 'HTX Chè La Bằng',
    nhomSanPham: 'Chè OCOP',
    sanPhamTieuBieu: 'Chè xanh La Bằng',
    diaChi: 'Xóm Rừng Vần, Xã La Bằng, Huyện Đại Từ',
    lat: 21.605,
    lng: 105.655,
    lienHe: 'chelabang@gmail.com',
    soDienThoai: '0208 3824 556',
    gioMoCua: '08:00 – 17:30',
    xepHang: '4 sao',
    image: 'https://picsum.photos/seed/tea2/600/400',
    huyen: 'dai-tu'
  },
  {
    id: '4',
    ten: 'HTX Nông sản an toàn Phú Lương',
    nhomSanPham: 'Thực phẩm sạch',
    sanPhamTieuBieu: 'Gạo nếp vải Phú Lương',
    diaChi: 'Thị trấn Đu, Huyện Phú Lương, Thái Nguyên',
    lat: 21.725,
    lng: 105.815,
    lienHe: 'phuluongfood@gmail.com',
    soDienThoai: '0987 654 321',
    gioMoCua: '08:00 – 20:00',
    xepHang: '4 sao',
    image: 'https://picsum.photos/seed/rice/600/400',
    huyen: 'phu-luong'
  },
  {
    id: '5',
    ten: 'Cơ sở sản xuất Tương nếp Úc Kỳ',
    nhomSanPham: 'Nông sản truyền thống',
    sanPhamTieuBieu: 'Tương nếp đặc sản Úc Kỳ',
    diaChi: 'Xã Úc Kỳ, Huyện Phú Bình, Thái Nguyên',
    lat: 21.465,
    lng: 105.955,
    lienHe: 'tuongucky@gmail.com',
    soDienThoai: '0345 678 910',
    gioMoCua: '07:00 – 19:00',
    xepHang: '3 sao',
    image: 'https://picsum.photos/seed/sauce/600/400',
    huyen: 'phu-binh'
  }
];
