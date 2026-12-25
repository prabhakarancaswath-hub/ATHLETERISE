import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Heart,
  MapPin,
  Navigation,
  Search,
  Star,
} from 'lucide-react';
import { DEMO_FACILITIES, type DemoFacility } from '../data/ecosystemData';
import { useEcosystem } from '../context/EcosystemContext';

export const FacilitiesPage: React.FC = () => {
  const { savedFacilityIds, toggleSaveFacility } = useEcosystem();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<DemoFacility>(DEMO_FACILITIES[0]);

  const filtered = DEMO_FACILITIES.filter((f) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.district.toLowerCase().includes(q) ||
      f.sports.some((s) => s.toLowerCase().includes(q))
    );
  });

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, { center: [10.6, 78.5], zoom: 7, scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    DEMO_FACILITIES.forEach((f) => {
      const marker = L.circleMarker([f.lat, f.lng], {
        radius: 10,
        fillColor: f.accessLabel === 'Free Public' ? '#8F1018' : '#2563EB',
        color: '#F5C451',
        weight: 2.5,
        fillOpacity: 0.92,
      }).addTo(map);
      marker.bindPopup(`<strong>${f.name}</strong><br/>${f.type} · ${f.district}`);
      marker.on('click', () => setSelected(f));
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const focusFacility = (f: DemoFacility) => {
    setSelected(f);
    mapRef.current?.setView([f.lat, f.lng], 11, { animate: true });
  };

  const saved = savedFacilityIds.includes(selected.id);

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center gap-2.5">
        <span className="w-10 h-10 rounded-2xl bg-[#FCE8E6] text-[#C8202B] flex items-center justify-center">
          <MapPin className="w-5 h-5" />
        </span>
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#25201D]">Nearby Facilities</h1>
          <p className="text-xs text-[#6E5B50]">Demonstration pins across Tamil Nadu — verify opening hours locally</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#8F1018] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search location, ground, swimming pool, district..."
          className="w-full rounded-full bg-white border border-[#E4CFB6] pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-[#8F1018] shadow-sm"
        />
      </div>

      {/* Map + Selected Preview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 ax-card rounded-3xl overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-[330px] sm:h-[430px]" />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Screen 7: Selected Facility Card */}
          <div className="ax-card rounded-3xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF3D6] text-[#9A5B08]">
                  {selected.accessLabel} · Demo
                </span>
                <h2 className="font-display font-bold text-xl text-[#25201D] mt-2">{selected.name}</h2>
                <p className="text-xs text-[#6E5B50] mt-0.5">
                  {selected.type} · {selected.district} · {selected.distanceKm} km (demo)
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9A5B08] bg-[#FEF3D6] px-2.5 py-1 rounded-full shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#D9A62E] text-[#D9A62E]" /> Sample
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selected.amenities.map((a) => (
                <span key={a} className="px-2.5 py-1 rounded-full bg-[#F1E5D5] text-[#680D17] text-[11px] font-semibold">
                  {a}
                </span>
              ))}
            </div>

            <p className="text-xs text-[#6E5B50]">{selected.hoursNote}</p>

            <div className="flex items-center gap-2.5">
              <a
                href={`https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lng}#map=14/${selected.lat}/${selected.lng}`}
                target="_blank"
                rel="noreferrer"
                className="btn-crimson flex-1 !py-2.5 !text-xs"
              >
                <Navigation className="w-4 h-4" /> Get Directions
              </a>
              <button
                onClick={() => toggleSaveFacility(selected.id, selected.name)}
                aria-label="Save facility"
                className={`p-2.5 rounded-full border transition ${
                  saved ? 'bg-[#FCE8E6] border-[#C8202B] text-[#C8202B]' : 'bg-white border-[#E4CFB6] text-[#680D17]'
                }`}
              >
                <Heart className={`w-5 h-5 ${saved ? 'fill-[#C8202B]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Scrollable List */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {filtered.map((f) => (
              <button
                key={f.id}
                onClick={() => focusFacility(f)}
                className={`w-full text-left rounded-2xl p-3.5 border transition ${
                  selected.id === f.id
                    ? 'bg-[#FCE8E6] border-[#C8202B]'
                    : 'bg-white border-[#EAD8C1] hover:border-[#D9A62E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-xs text-[#25201D] truncate">{f.name}</p>
                  <span className="text-[10px] font-mono text-[#8F1018] shrink-0">{f.distanceKm} km</span>
                </div>
                <p className="text-[11px] text-[#6E5B50] mt-0.5">{f.type} · {f.district}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
