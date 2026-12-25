import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Award,
  Dumbbell,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Info,
  MapPin,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '../lib/api';
import { LoadingState, PageHeader, StatCard } from '../components/UI';

const COLORS = ['#38BDF8', '#10B981', '#F59E0B', '#818CF8', '#F43F5E'];

export const SDGImpactPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<L.Map | null>(null);

  useEffect(() => {
    apiFetch('/impact/sdg10').then(setData);
  }, []);

  useEffect(() => {
    if (!data || !mapRef.current || leafletRef.current) return;
    const map = L.map(mapRef.current, { center: [10.8, 78.7], zoom: 7, scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    (data.districts || []).forEach((d: any) => {
      if (!d.lat || !d.lng) return;
      L.circleMarker([d.lat, d.lng], {
        radius: Math.max(8, Math.min(22, 7 + d.athlete_count * 4)),
        fillColor: d.rural_count > 0 ? '#10B981' : '#38BDF8',
        color: '#070D19',
        weight: 2,
        fillOpacity: 0.85,
      })
        .bindPopup(
          `<strong>${d.district}</strong><br/>Athletes: ${d.athlete_count}<br/>Rural Athletes: ${d.rural_count}`
        )
        .addTo(map);
    });
    leafletRef.current = map;
    return () => {
      map.remove();
      leafletRef.current = null;
    };
  }, [data]);

  if (!data) return <LoadingState label="Aggregating live SDG 10 database indicators..." />;

  const k = data.kpis;

  return (
    <div>
      <PageHeader
        eyebrow="United Nations SDG 10 · Reduced Inequalities"
        title="Live Platform Impact Dashboard"
        description="Every indicator below is aggregated directly via live SQL queries from the ATHLETIX database—never fabricated or hardcoded impact claims."
      />

      <div className="mb-8 rounded-2xl bg-sky-500/10 border border-sky-400/25 p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-200">
        <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
        <p>{data.data_source_notice}</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Rural Athletes Registered"
          value={k.rural_athletes}
          sublabel={`${k.rural_share_pct}% of ${k.total_athletes} registered athletes`}
          icon={<Users className="w-5 h-5" />}
          accent="green"
        />
        <StatCard
          label="Free & Govt Facilities"
          value={k.free_facilities}
          sublabel={`${k.govt_facilities} govt-supported of ${k.total_facilities} total`}
          icon={<MapPin className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          label="Women & Underrepresented"
          value={k.female_athletes}
          sublabel={`${k.economically_disadvantaged} economically disadvantaged tagged`}
          icon={<HeartHandshake className="w-5 h-5" />}
          accent="violet"
        />
        <StatCard
          label="Official Schemes Listed"
          value={k.scholarships_listed}
          sublabel="Verified government portals"
          icon={<GraduationCap className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          label="Free Training Sessions"
          value={k.free_training_sessions}
          sublabel={`${k.ai_plans_generated} AI plans generated`}
          icon={<Dumbbell className="w-5 h-5" />}
          accent="blue"
        />
        <StatCard
          label="Coach Connections"
          value={k.coach_connections}
          sublabel="Active/pending mentorships"
          icon={<Globe2 className="w-5 h-5" />}
          accent="green"
        />
        <StatCard
          label="Gear Donations Listed"
          value={k.equipment_donations}
          sublabel={`${k.donation_requests} athlete requests`}
          icon={<HeartHandshake className="w-5 h-5" />}
          accent="amber"
        />
        <StatCard
          label="Competition Participants"
          value={k.athletes_in_competitions}
          sublabel={`${k.total_competition_registrations} total applications`}
          icon={<Award className="w-5 h-5" />}
          accent="violet"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-1">Competition Level Progression</h3>
          <p className="text-xs text-slate-400 mb-4">Registered entries across village → taluk → district → state tiers</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.competition_progression}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="level" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }} />
                <Bar dataKey="entries" fill="#38BDF8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-1">Athlete Gender Inclusion</h3>
          <p className="text-xs text-slate-400 mb-4">Live breakdown of registered athletes</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.gender_breakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={4}
                  label
                >
                  {data.gender_breakdown.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Geographical Map */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Geographical Reach Across Tamil Nadu</h3>
            <p className="text-xs text-slate-400">Green bubbles indicate rural athletes represented in that district</p>
          </div>
        </div>
        <div ref={mapRef} className="w-full h-[420px]" />
      </div>
    </div>
  );
};
