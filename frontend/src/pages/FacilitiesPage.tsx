import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import {
  Accessibility,
  Clock,
  LocateFixed,
  MapPin,
  Phone,
  Plus,
  Search,
  Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { DistrictEntry, Facility, Sport } from '../types';
import { DemoBadge, EmptyState, LoadingState, Modal, PageHeader } from '../components/UI';

const FACILITY_TYPES = [
  'Athletics Track',
  'Football Ground',
  'Basketball Court',
  'Swimming Pool',
  'Badminton Court',
  'Tennis Court',
  'Gym',
  'Boxing Training Centre',
  'Wrestling Academy',
  'Government Sports Hostel',
  'Public Sports Facility',
  'Private Sports Academy',
];

export const FacilitiesPage: React.FC = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);
  const [districts, setDistricts] = useState<DistrictEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [showAdd, setShowAdd] = useState(false);

  // Filters
  const [sport, setSport] = useState(params.get('sport') || 'all');
  const [district, setDistrict] = useState('all');
  const [facType, setFacType] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [lowCostOnly, setLowCostOnly] = useState(false);
  const [govtOnly, setGovtOnly] = useState(false);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [q, setQ] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [maxDist, setMaxDist] = useState<string>('');

  const [newFac, setNewFac] = useState({
    name: '',
    facility_type: 'Athletics Track',
    district: 'Madurai',
    taluk: '',
    address: '',
    lat: 9.9252,
    lng: 78.1198,
    sports: ['athletics'],
    opening_hours: '5:30 AM - 8:00 PM',
    price_tier: 'free',
    price_details: 'Free public access',
    is_free: true,
    is_govt_supported: true,
    accessibility_features: ['Step-free entrance'],
    description: '',
  });

  useEffect(() => {
    apiFetch<{ sports: Sport[] }>('/sports').then((r) => setSports(r.sports)).catch(() => {});
    apiFetch<{ districts: DistrictEntry[] }>('/locations/tamil-nadu').then((r) => setDistricts(r.districts)).catch(() => {});
  }, []);

  const FALLBACK_FACILITIES: Facility[] = [
    {
      id: 8001,
      name: 'Madurai Public Athletics Ground [DEMO]',
      facility_type: 'Athletics Track',
      state: 'Tamil Nadu',
      district: 'Madurai',
      taluk: 'Madurai North',
      address: 'Sample Community Track Area (Demo Placeholder)',
      lat: 9.9362,
      lng: 78.1338,
      sports: ['athletics', 'football'],
      equipment_available: ['400m loop', 'Long jump pit'],
      opening_hours: '5:30 AM - 7:30 PM',
      price_tier: 'free',
      price_details: 'Free public access (demo)',
      is_free: true,
      is_govt_supported: false,
      accessibility_features: ['Step-free entrance'],
      photos: [],
      description: 'Offline sample demonstration ground shown when backend API is disconnected.',
      verification_status: 'demo',
      is_demo: true,
      avg_rating: 4.5,
      review_count: 1,
    },
    {
      id: 8002,
      name: 'Coimbatore Youth Multi-Sport Hub [DEMO]',
      facility_type: 'Public Sports Facility',
      state: 'Tamil Nadu',
      district: 'Coimbatore',
      address: 'Sample District Precinct (Demo Placeholder)',
      lat: 10.9998,
      lng: 76.9765,
      sports: ['athletics', 'badminton', 'basketball'],
      equipment_available: ['Outdoor courts', 'Drinking water'],
      opening_hours: '6:00 AM - 8:00 PM',
      price_tier: 'free',
      is_free: true,
      is_govt_supported: false,
      accessibility_features: ['Wheelchair accessible entry'],
      photos: [],
      description: 'Illustrative demo multi-sport facility.',
      verification_status: 'demo',
      is_demo: true,
      avg_rating: 4.2,
      review_count: 1,
    },
  ];

  const loadFacilities = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (sport !== 'all') qs.set('sport', sport);
      if (district !== 'all') qs.set('district', district);
      if (facType !== 'all') qs.set('facility_type', facType);
      if (freeOnly) qs.set('free_only', 'true');
      if (lowCostOnly) qs.set('low_cost_only', 'true');
      if (govtOnly) qs.set('govt_only', 'true');
      if (accessibleOnly) qs.set('accessible_only', 'true');
      if (q.trim()) qs.set('q', q.trim());
      if (userCoords) {
        qs.set('lat', String(userCoords.lat));
        qs.set('lng', String(userCoords.lng));
        if (maxDist) qs.set('max_distance_km', maxDist);
      }
      const res = await apiFetch<{ facilities: Facility[] }>(`/facilities?${qs.toString()}`);
      setFacilities(res.facilities || []);
    } catch {
      setFacilities(FALLBACK_FACILITIES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(loadFacilities, 180);
    return () => clearTimeout(t);
  }, [sport, district, facType, freeOnly, lowCostOnly, govtOnly, accessibleOnly, q, userCoords, maxDist]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [10.85, 78.7],
      zoom: 7,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update map markers whenever facilities change
  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return;
    markersRef.current.clearLayers();
    const bounds: [number, number][] = [];

    facilities.forEach((f) => {
      const color = f.is_free ? '#10B981' : f.is_govt_supported ? '#38BDF8' : '#F59E0B';
      const marker = L.circleMarker([f.lat, f.lng], {
        radius: 9,
        fillColor: color,
        color: '#070D19',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.92,
      });
      marker.bindPopup(
        `<div style="min-width:190px">
          <div style="font-weight:700;color:#fff;font-size:13px">${f.name}</div>
          <div style="color:#94a3b8;font-size:11px;margin-top:2px">${f.facility_type} · ${f.district}</div>
          <div style="margin-top:6px;font-size:11px;color:${f.is_free ? '#34D399' : '#38BDF8'};font-weight:600">
            ${f.is_free ? 'FREE ACCESS' : f.price_tier.replace('_', ' ').toUpperCase()}
            ${f.is_govt_supported ? ' · GOVT SUPPORTED' : ''}
          </div>
          ${f.distance_km != null ? `<div style="font-size:11px;color:#cbd5e1;margin-top:3px">${f.distance_km} km away</div>` : ''}
        </div>`
      );
      marker.on('click', () => openDetails(f.id));
      marker.addTo(markersRef.current!);
      bounds.push([f.lat, f.lng]);
    });

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 7,
        fillColor: '#60A5FA',
        color: '#fff',
        weight: 2,
        fillOpacity: 1,
      })
        .bindPopup('Your Location')
        .addTo(markersRef.current!);
    }

    if (bounds.length > 0) {
      mapRef.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
    }
  }, [facilities, userCoords]);

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {
        // Fallback: center on selected district or Madurai
        const d = districts.find((x) => x.district === (district === 'all' ? 'Madurai' : district));
        if (d) setUserCoords({ lat: d.lat, lng: d.lng });
      }
    );
  };

  const openDetails = async (id: number) => {
    const res = await apiFetch(`/facilities/${id}`);
    setSelected(res.facility);
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await apiFetch(`/facilities/${selected.id}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating: reviewRating, comment: reviewText }),
    });
    setReviewText('');
    openDetails(selected.id);
    loadFacilities();
  };

  const submitFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/facilities', {
      method: 'POST',
      body: JSON.stringify(newFac),
    });
    setShowAdd(false);
    loadFacilities();
  };

  const canPublish = user && ['facility_owner', 'academy', 'admin'].includes(user.role);

  return (
    <div>
      <PageHeader
        eyebrow="OpenStreetMap & Leaflet Discovery"
        title="Nearby Sports Facilities"
        description="Free and government-supported tracks, public grounds, pools, and hostels are automatically prioritized first. Listings marked DEMO are illustrative placeholders."
        action={
          <div className="flex flex-wrap gap-2">
            <button onClick={useMyLocation} className="btn-secondary !text-xs">
              <LocateFixed className="w-4 h-4 text-sky-400" />
              {userCoords ? 'Location Active' : 'Sort by My Location'}
            </button>
            {canPublish && (
              <button onClick={() => setShowAdd(true)} className="btn-emerald !text-xs">
                <Plus className="w-4 h-4" />
                Add Facility
              </button>
            )}
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="glass-panel rounded-2xl p-4 mb-6 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ground, taluk, district..." className="input-dark pl-10" />
          </div>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input-dark">
            <option value="all">All 38 TN Districts</option>
            {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
          </select>
          <select value={sport} onChange={(e) => setSport(e.target.value)} className="input-dark">
            <option value="all">All Sports</option>
            {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
          <select value={facType} onChange={(e) => setFacType(e.target.value)} className="input-dark">
            <option value="all">All Facility Types</option>
            {FACILITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 cursor-pointer">
            <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} />
            Free Only
          </label>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-400/25 text-sky-300 cursor-pointer">
            <input type="checkbox" checked={lowCostOnly} onChange={(e) => setLowCostOnly(e.target.checked)} />
            Free + Low-Cost
          </label>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-400/25 text-blue-300 cursor-pointer">
            <input type="checkbox" checked={govtOnly} onChange={(e) => setGovtOnly(e.target.checked)} />
            Government-Supported
          </label>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer">
            <input type="checkbox" checked={accessibleOnly} onChange={(e) => setAccessibleOnly(e.target.checked)} />
            Accessibility Listed
          </label>
          {userCoords && (
            <select value={maxDist} onChange={(e) => setMaxDist(e.target.value)} className="rounded-lg bg-[var(--bg-elevated)] border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200">
              <option value="">Any Distance</option>
              <option value="25">Within 25 km</option>
              <option value="75">Within 75 km</option>
              <option value="150">Within 150 km</option>
            </select>
          )}
        </div>
      </div>

      {/* Interactive Map + List split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden border-slate-700/70">
          <div className="px-4 py-2.5 bg-[var(--bg-elevated)] border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-200">Interactive Map ({facilities.length} facilities)</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Free</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Govt/Subsidized</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Private</span>
            </div>
          </div>
          <div ref={mapContainerRef} className="w-full h-[460px] lg:h-[600px]" />
        </div>

        <div className="lg:col-span-5 space-y-3 max-h-[650px] overflow-y-auto pr-1">
          {loading ? (
            <LoadingState label="Searching facilities..." />
          ) : facilities.length === 0 ? (
            <EmptyState
              icon={<MapPin className="w-6 h-6" />}
              title="No matching facilities"
              description="Try widening your filters or choosing All Districts."
            />
          ) : (
            facilities.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  openDetails(f.id);
                  mapRef.current?.setView([f.lat, f.lng], 12);
                }}
                className="w-full text-left glass-panel glass-panel-hover rounded-2xl p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-white text-sm leading-snug">{f.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {f.facility_type} · {f.taluk ? `${f.taluk}, ` : ''}{f.district}
                    </p>
                  </div>
                  {f.distance_km != null && (
                    <span className="font-mono text-xs text-sky-300 shrink-0">{f.distance_km} km</span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {f.is_free && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-bold text-emerald-300">
                      FREE
                    </span>
                  )}
                  {f.is_govt_supported && (
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[10px] font-bold text-sky-300">
                      GOVT SUPPORTED
                    </span>
                  )}
                  {f.price_tier === 'low_cost' && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-[10px] font-bold text-blue-300">LOW COST</span>
                  )}
                  {f.is_demo && <DemoBadge />}
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    {f.avg_rating || 'New'} ({f.review_count || 0})
                  </span>
                  <span className="inline-flex items-center gap-1 truncate max-w-[190px]">
                    <Clock className="w-3 h-3" /> {f.opening_hours}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Details Modal */}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || ''} maxWidth="max-w-2xl">
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              {selected.is_free && <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">FREE ACCESS</span>}
              {selected.is_govt_supported && <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-bold">Government-Supported</span>}
              {selected.is_demo && <DemoBadge label="ILLUSTRATIVE DEMO LISTING" />}
            </div>
            <p className="text-slate-300">{selected.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                <p className="text-slate-400 mb-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-sky-400" /> Location</p>
                <p className="text-slate-100">{selected.address}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                <p className="text-slate-400 mb-1 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emerald-400" /> Opening Hours</p>
                <p className="text-slate-100">{selected.opening_hours}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                <p className="text-slate-400 mb-1">Pricing Details</p>
                <p className="text-slate-100">{selected.price_details || selected.price_tier}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                <p className="text-slate-400 mb-1 flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-sky-400" /> Contact</p>
                <p className="text-slate-100">{selected.contact_phone || 'Not listed'}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 mb-1.5">Available Sports</h4>
              <div className="flex flex-wrap gap-1.5">
                {(selected.sports || []).map((s: string) => (
                  <span key={s} className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-200 capitalize">{s}</span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 mb-1.5">Equipment Available</h4>
              <div className="flex flex-wrap gap-1.5">
                {(selected.equipment_available || []).map((eq: string) => (
                  <span key={eq} className="px-2.5 py-1 rounded-lg bg-[var(--bg-elevated)] border border-slate-700 text-xs text-slate-300">{eq}</span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 mb-1.5 flex items-center gap-1">
                <Accessibility className="w-3.5 h-3.5 text-emerald-400" /> Accessibility Features
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(selected.accessibility_features || []).map((af: string) => (
                  <span key={af} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/20 text-xs text-emerald-200">{af}</span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800">
              <h4 className="font-semibold text-white mb-2">Community Reviews ({selected.reviews?.length || 0})</h4>
              <div className="space-y-2 mb-3">
                {(selected.reviews || []).map((rv: any) => (
                  <div key={rv.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-200">{rv.author_name}</span>
                      <span className="text-amber-400 font-mono">{rv.rating} / 5 ★</span>
                    </div>
                    <p className="text-slate-400">{rv.comment}</p>
                  </div>
                ))}
              </div>
              {user && (
                <form onSubmit={submitReview} className="flex flex-col sm:flex-row gap-2">
                  <select value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))} className="input-dark sm:w-28">
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                  <input value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share accessibility or surface feedback..." className="input-dark flex-1" />
                  <button type="submit" className="btn-primary !text-xs">Post</button>
                </form>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add Facility Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Publish Sports Facility">
        <form onSubmit={submitFacility} className="space-y-3 text-sm">
          <input required placeholder="Facility Name" value={newFac.name} onChange={(e) => setNewFac({ ...newFac, name: e.target.value })} className="input-dark" />
          <div className="grid grid-cols-2 gap-3">
            <select value={newFac.facility_type} onChange={(e) => setNewFac({ ...newFac, facility_type: e.target.value })} className="input-dark">
              {FACILITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={newFac.district} onChange={(e) => setNewFac({ ...newFac, district: e.target.value })} className="input-dark">
              {districts.map((d) => <option key={d.district} value={d.district}>{d.district}</option>)}
            </select>
          </div>
          <input required placeholder="Full Address" value={newFac.address} onChange={(e) => setNewFac({ ...newFac, address: e.target.value })} className="input-dark" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" step="0.0001" required placeholder="Latitude" value={newFac.lat} onChange={(e) => setNewFac({ ...newFac, lat: Number(e.target.value) })} className="input-dark" />
            <input type="number" step="0.0001" required placeholder="Longitude" value={newFac.lng} onChange={(e) => setNewFac({ ...newFac, lng: Number(e.target.value) })} className="input-dark" />
          </div>
          <input required placeholder="Opening Hours" value={newFac.opening_hours} onChange={(e) => setNewFac({ ...newFac, opening_hours: e.target.value })} className="input-dark" />
          <select value={newFac.price_tier} onChange={(e) => setNewFac({ ...newFac, price_tier: e.target.value, is_free: e.target.value === 'free' })} className="input-dark">
            <option value="free">Free Public Access</option>
            <option value="low_cost">Low-Cost Subsidized</option>
            <option value="moderate">Moderate</option>
            <option value="premium">Premium</option>
          </select>
          <textarea rows={2} placeholder="Description" value={newFac.description} onChange={(e) => setNewFac({ ...newFac, description: e.target.value })} className="input-dark" />
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={newFac.is_govt_supported} onChange={(e) => setNewFac({ ...newFac, is_govt_supported: e.target.checked })} />
            Government-supported facility / hostel
          </label>
          <button type="submit" className="btn-emerald w-full">Publish Facility</button>
        </form>
      </Modal>
    </div>
  );
};
