import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Store } from '../types';

interface StoreMapProps {
  stores: Store[];
  selectedStore: Store | null;
  onSelectStore: (store: Store) => void;
}

const StoreMap: React.FC<StoreMapProps> = ({ stores, selectedStore, onSelectStore }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const hasFittedBoundsRef = useRef(false);
  const isInitializingRef = useRef(true);

  // Debug log
  console.log('🗺️ StoreMap - Props:', {
    storesCount: stores.length,
    selectedStore: selectedStore?.ten || 'null',
    hasFittedBounds: hasFittedBoundsRef.current,
    isInitializing: isInitializingRef.current
  });

  // 1. Initialize map - CHỈ CHẠY 1 LẦN
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    console.log('🆕 Initializing map...');
    
    mapRef.current = L.map(mapContainerRef.current, {
      center: [21.59, 105.84], // Tọa độ trung tâm Thái Nguyên
      zoom: 11, // Zoom out để thấy toàn bộ tỉnh
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapRef.current);

    isInitializingRef.current = false;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 2. Create/update markers - CHỈ PHỤ THUỘC VÀO stores
  useEffect(() => {
    if (!mapRef.current || stores.length === 0) return;

    console.log('📍 Creating/updating markers for', stores.length, 'stores');
    console.log('📍 Selected store:', selectedStore?.ten || 'null');

    // Clear existing markers
    Object.values(markersRef.current).forEach((m: L.Marker) => m.remove());
    markersRef.current = {};

    const map = mapRef.current;

    // Create markers for all stores
    stores.forEach(store => {
      const isSelected = selectedStore?.id === store.id;
      
      const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-8 h-8 rounded-full ${isSelected ? 'bg-[#D4AF37]' : 'bg-[#2D5A27]'} border-2 border-white shadow-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div class="absolute -top-1 -right-1 ${isSelected ? 'bg-[#2D5A27]' : 'bg-[#D4AF37]'} w-4 h-4 rounded-full border border-white flex items-center justify-center">
              <span class="text-[9px] font-bold text-white">${store.xepHang.charAt(0)}</span>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      const marker = L.marker([store.lat, store.lng], { 
        icon: customIcon,
        title: store.ten
      })
        .addTo(map)
        .on('click', () => {
          console.log('🎯 Marker clicked:', store.ten);
          onSelectStore(store);
        });

      markersRef.current[store.id] = marker;
    });

    // QUAN TRỌNG: Chỉ fitBounds khi CHƯA BAO GIỜ fitBounds VÀ KHÔNG CÓ selectedStore
    if (!hasFittedBoundsRef.current && !selectedStore && stores.length > 0) {
      console.log('🌍 First time - fitting bounds to show all stores');
      const group = L.featureGroup(Object.values(markersRef.current));
      const bounds = group.getBounds();
      
      // Kiểm tra bounds hợp lệ
      if (bounds.isValid()) {
        map.fitBounds(bounds.pad(0.15), {
          animate: true,
          duration: 1,
          maxZoom: 12 // Giới hạn zoom tối đa để không zoom quá sâu
        });
        hasFittedBoundsRef.current = true;
      }
    }

  }, [stores, onSelectStore]); // KHÔNG phụ thuộc vào selectedStore ở đây!

  // 3. Handle selected store change - ZOOM KHI CÓ selectedStore
  useEffect(() => {
    if (!mapRef.current) return;

    console.log('🎯 Selected store changed:', selectedStore?.ten || 'null');

    if (selectedStore && markersRef.current[selectedStore.id]) {
      // CÓ selectedStore: Zoom đến store đó
      console.log('🎯 Zooming to selected store:', selectedStore.ten);
      
      const marker = markersRef.current[selectedStore.id];
      const latLng = marker.getLatLng();
      
      // Update marker appearance
      Object.keys(markersRef.current).forEach(storeId => {
        const marker = markersRef.current[storeId];
        const store = stores.find(s => s.id === storeId);
        
        if (store) {
          const isSelected = selectedStore.id === store.id;
          
          const customIcon = L.divIcon({
            className: 'custom-div-icon',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="w-8 h-8 rounded-full ${isSelected ? 'bg-[#D4AF37]' : 'bg-[#2D5A27]'} border-2 border-white shadow-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <div class="absolute -top-1 -right-1 ${isSelected ? 'bg-[#2D5A27]' : 'bg-[#D4AF37]'} w-4 h-4 rounded-full border border-white flex items-center justify-center">
                  <span class="text-[9px] font-bold text-white">${store.xepHang.charAt(0)}</span>
                </div>
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
          });
          
          marker.setIcon(customIcon);
        }
      });

      // Zoom to selected store
      mapRef.current.flyTo(latLng, 15, {
        duration: 1.5,
        easeLinearity: 0.25
      });

    } else if (!selectedStore && stores.length > 0) {
      // KHÔNG CÓ selectedStore: Hiển thị toàn bộ
      console.log('🌍 No selected store - showing full view');
      
      // Update all markers to default (non-selected) style
      Object.keys(markersRef.current).forEach(storeId => {
        const marker = markersRef.current[storeId];
        const store = stores.find(s => s.id === storeId);
        
        if (store) {
          const customIcon = L.divIcon({
            className: 'custom-div-icon',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="w-8 h-8 rounded-full bg-[#2D5A27] border-2 border-white shadow-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <div class="absolute -top-1 -right-1 bg-[#D4AF37] w-4 h-4 rounded-full border border-white flex items-center justify-center">
                  <span class="text-[9px] font-bold text-white">${store.xepHang.charAt(0)}</span>
                </div>
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
          });
          
          marker.setIcon(customIcon);
        }
      });
      
      // Fit bounds để hiển thị tất cả stores
      if (Object.keys(markersRef.current).length > 0) {
        const group = L.featureGroup(Object.values(markersRef.current));
        const bounds = group.getBounds();
        
        if (bounds.isValid()) {
          mapRef.current.flyToBounds(bounds.pad(0.15), {
            duration: 1.5,
            easeLinearity: 0.25,
            maxZoom: 12 // Giới hạn zoom
          });
        }
      }
    }
  }, [selectedStore, stores]); // Chỉ phụ thuộc vào selectedStore

  return <div ref={mapContainerRef} className="w-full h-full z-0" />;
};

export default StoreMap;