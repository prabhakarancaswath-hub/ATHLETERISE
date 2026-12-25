import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Award, MapPin, Trophy, UserCircle } from 'lucide-react';
import { apiFetch, mediaUrl } from '../lib/api';
import { DemoBadge, EmptyState, LoadingState, VerifiedBadge } from '../components/UI';

export const PublicProfilePage: React.FC = () => {
  const { slug } = useParams();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    apiFetch(`/profile/public/${slug}`)
      .then(setData)
      .catch((e) => setError(e.message || 'Profile not found'));
  }, [slug]);

  if (error) {
    return <EmptyState title="Portfolio Not Found" description={error} />;
  }
  if (!data) return <LoadingState label="Loading public sports portfolio..." />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass-panel rounded-3xl p-8 flex flex-col sm:flex-row items-center gap-6">
        {data.user.avatar_url ? (
          <img
            src={mediaUrl(data.user.avatar_url)}
            alt={data.user.full_name}
            className="w-28 h-28 rounded-2xl object-cover border-2 border-sky-400/50"
          />
        ) : (
          <div className="w-28 h-28 rounded-2xl bg-slate-800 flex items-center justify-center">
            <UserCircle className="w-16 h-16 text-slate-400" />
          </div>
        )}
        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
            <h1 className="text-3xl font-bold text-white">{data.user.full_name}</h1>
            {data.user.full_name.includes('[DEMO]') && <DemoBadge />}
          </div>
          <p className="text-sm text-sky-400 font-semibold mt-1 uppercase tracking-wider">
            {(data.profile?.primary_sport || 'Athletics').replace('-', ' ')} · {data.profile?.training_level}
          </p>
          <p className="text-xs text-slate-400 mt-1 inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {data.profile?.taluk ? `${data.profile.taluk}, ` : ''}
            {data.profile?.district}, {data.profile?.state}
          </p>
          {data.profile?.bio && <p className="mt-3 text-sm text-slate-300 max-w-xl">{data.profile.bio}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-amber-300" />
            Recorded Results
          </h2>
          {data.results.length === 0 ? (
            <p className="text-sm text-slate-400">No competition results posted yet.</p>
          ) : (
            <div className="space-y-3">
              {data.results.map((r: any) => (
                <div key={r.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white text-sm">{r.event_discipline}</span>
                    <span className="font-mono font-bold text-sky-300">{r.score_display}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 flex-wrap">
                    <VerifiedBadge status={r.verification_status} />
                    <span className="text-[11px] uppercase text-slate-400">{r.record_tier.replace('_', ' ')}</span>
                    {Boolean(r.is_demo) && <DemoBadge />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-emerald-400" />
            Achievements
          </h2>
          {data.achievements.length === 0 ? (
            <p className="text-sm text-slate-400">No achievements posted yet.</p>
          ) : (
            <div className="space-y-3">
              {data.achievements.map((a: any) => (
                <div key={a.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-white text-sm">{a.title}</p>
                    <VerifiedBadge status={a.verification_status} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{a.level?.toUpperCase()} · {a.medal || 'Honour'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
