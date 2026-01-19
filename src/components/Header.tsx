import React from 'react';
import { Search, Filter, Navigation, X } from 'lucide-react';
import { DISTRICTS } from '../constants';
import { useSearch } from '../contexts/SearchContext';

const Header: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    selectedDistrict,
    setSelectedDistrict,
    handleSearch
  } = useSearch();

  return (
    <header className="bg-[#2D5A27] text-white shadow-lg z-20">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-2 mb-2 md:mb-0">
            <img 
              src="https://picsum.photos/seed/logo/40/40" 
              alt="OCOP Logo" 
              className="w-10 h-10 rounded-full border-2 border-white/50"
            />
            <div className="leading-tight">
              <h1 className="font-bold text-lg uppercase tracking-wider">OCOP THÁI NGUYÊN</h1>
              <p className="text-xs text-green-100">Cổng thông tin điểm bán sản phẩm địa phương</p>
            </div>
          </div>

          <div className="flex-1 w-full flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Tìm sản phẩm OCOP, cửa hàng, hợp tác xã..."
                className="w-full pl-10 pr-10 py-2.5 rounded text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select 
              disabled
              className="bg-white/10 border border-white/20 text-white rounded px-3 py-2 cursor-not-allowed hidden lg:block"
            >
              <option>Tỉnh Thái Nguyên</option>
            </select>

            <div className="relative">
              <select
                className="w-full sm:w-auto bg-white border-none text-gray-800 rounded px-4 py-2.5 pr-10 appearance-none focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
              >
                {DISTRICTS.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
            </div>

            <button
              onClick={handleSearch}
              className="bg-[#D4AF37] hover:bg-[#b8962f] text-white font-bold px-8 py-2.5 rounded transition-colors uppercase tracking-wide"
            >
              TÌM KIẾM
            </button>
          </div>
        </div>
        
        <div className="mt-3 flex gap-4 text-sm">
            <button className="text-green-100 hover:text-white underline flex items-center gap-1">
              <Navigation className="w-4 h-4" />
              Tìm điểm OCOP gần bạn (≤ 20 km)
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;