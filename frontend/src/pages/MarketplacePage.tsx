import React, { useEffect, useState } from 'react';
import { ExternalLink, HeartHandshake, Plus, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { GearListing, MarketplaceCategory } from '../types';
import { DemoBadge, LoadingState, Modal, PageHeader } from '../components/UI';

export const MarketplacePage: React.FC = () => {
  const { user } = useAuth();
  const [listings, setListings] = useState<GearListing[]>([]);
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [selectedCat, setSelectedCat] = useState('all');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [newGear, setNewGear] = useState({
    title: '',
    category: 'Running Shoes',
    sport_slug: 'athletics',
    brand: '',
    condition: 'donated',
    is_donation: true,
    district: 'Madurai',
    description: '',
  });

  const FALLBACK_GEAR: GearListing[] = [
    {
      id: 7001,
      title: 'Gently Used Running Shoes — UK 8 [DEMO DONATION]',
      category: 'Running Shoes',
      sport_slug: 'athletics',
      condition: 'donated',
      is_donation: true,
      is_subsidized: false,
      seller_name: 'Community Athletics Circle [DEMO]',
      seller_type: 'academy',
      district: 'Madurai',
      specs: { size: 'UK 8' },
      description: 'Offline sample donation listing — zero cost for grassroots athletes.',
      is_demo: true,
    },
    {
      id: 7002,
      title: 'Junior Badminton Rackets (Pair) [DEMO DONATION]',
      category: 'Badminton Rackets',
      sport_slug: 'badminton',
      condition: 'donated',
      is_donation: true,
      is_subsidized: false,
      seller_name: 'Youth Sports Volunteer [DEMO]',
      seller_type: 'coach',
      district: 'Tirunelveli',
      specs: { count: '2 rackets' },
      description: 'Sample free equipment donation item.',
      is_demo: true,
    },
  ];
  const FALLBACK_CATS: MarketplaceCategory[] = [
    {
      category: 'Running Shoes',
      sport_slug: 'athletics',
      buying_tip: 'Check heel support and thumb-width toe room before prioritizing brands.',
      links: [{ label: 'Decathlon India', url: 'https://www.decathlon.in/search?query=running+shoes' }],
    },
    {
      category: 'Badminton Rackets',
      sport_slug: 'badminton',
      buying_tip: 'Durable steel/aluminium frames & nylon shuttles suit beginners well.',
      links: [{ label: 'Decathlon India', url: 'https://www.decathlon.in/search?query=badminton+racket' }],
    },
  ];

  const load = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (selectedCat !== 'all') qs.set('category', selectedCat);
      const res = await apiFetch(`/marketplace/listings?${qs.toString()}`);
      setListings(res.listings || []);
      setCategories(res.categories || []);
    } catch {
      setListings(FALLBACK_GEAR);
      setCategories(FALLBACK_CATS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [selectedCat]);

  const requestItem = async (id: number) => {
    if (!user) {
      setNotice('Please sign in first to request donated sports equipment.');
      return;
    }
    const res = await apiFetch(`/marketplace/listings/${id}/request`, {
      method: 'POST',
      body: JSON.stringify({ message: 'Requesting equipment for regular training via ATHLETIX.' }),
    });
    setNotice(res.message);
  };

  const createListing = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/marketplace/listings', {
      method: 'POST',
      body: JSON.stringify(newGear),
    });
    setShowAdd(false);
    setNotice('Your donated equipment listing is now live in SPORTS FOR EVERYONE!');
    load();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Zero Fake Prices · Transparent Retail & Donations"
        title="Affordable Gear & SPORTS FOR EVERYONE"
        description="Request free community-donated equipment or compare categories using direct links to trusted Indian shopping platforms—never fabricated prices or fake SKUs."
        action={
          user && (
            <button onClick={() => setShowAdd(true)} className="btn-emerald !text-xs">
              <Plus className="w-4 h-4" /> Donate Equipment
            </button>
          )
        }
      />

      {notice && (
        <div className="mb-6 rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-sm text-emerald-200 flex justify-between">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-xs underline">Dismiss</button>
        </div>
      )}

      {/* Dedicated SPORTS FOR EVERYONE section */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 mb-10 border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 via-[#0C1426] to-[#0C1426]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <HeartHandshake className="w-4 h-4" /> SPORTS FOR EVERYONE
            </span>
            <h2 className="text-2xl font-bold text-white mt-1">Donated & Subsidized Equipment</h2>
            <p className="text-xs text-slate-400 mt-1">
              Priority support for rural and economically disadvantaged athletes. Sample entries are clearly marked DEMO.
            </p>
          </div>
          <select value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)} className="input-dark sm:w-56">
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
          </select>
        </div>

        {loading ? (
          <LoadingState label="Loading community donations..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {listings.map((item) => (
              <div key={item.id} className="rounded-2xl bg-[var(--bg-elevated)] border border-slate-800 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                      {item.is_donation ? 'FREE DONATION' : 'SUBSIDIZED'}
                    </span>
                    {item.is_demo && <DemoBadge label="DEMO" />}
                  </div>
                  <h3 className="font-bold text-white text-sm leading-snug">{item.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-1">{item.category} · {item.district || 'TN'}</p>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">{item.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800">
                  <p className="text-[11px] text-slate-400 mb-2">Shared by: {item.seller_name}</p>
                  <button onClick={() => requestItem(item.id)} className="btn-emerald w-full !py-1.5 !text-xs">
                    Request Free Gear
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Honest Retail Search & Category Buying Guide */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-sky-400" />
            Smart Buying Guides & Live Retail Search
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Click directly through to legitimate Indian sports retailers to compare real-time prices, reviews, and discounts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.category} className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">{cat.category}</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{cat.buying_tip}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {cat.links.map((lk) => (
                  <a
                    key={lk.url}
                    href={lk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-sky-400 px-3 py-1.5 text-xs font-semibold text-sky-300 transition"
                  >
                    {lk.label} <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Donate Sports Equipment">
        <form onSubmit={createListing} className="space-y-3 text-sm">
          <input required placeholder="Item Title (e.g. UK 7 Running Shoes)" value={newGear.title} onChange={(e) => setNewGear({ ...newGear, title: e.target.value })} className="input-dark" />
          <select value={newGear.category} onChange={(e) => setNewGear({ ...newGear, category: e.target.value })} className="input-dark">
            {categories.map((c) => <option key={c.category} value={c.category}>{c.category}</option>)}
          </select>
          <input placeholder="District" value={newGear.district} onChange={(e) => setNewGear({ ...newGear, district: e.target.value })} className="input-dark" />
          <textarea rows={3} placeholder="Condition & sizing details" value={newGear.description} onChange={(e) => setNewGear({ ...newGear, description: e.target.value })} className="input-dark" />
          <button type="submit" className="btn-emerald w-full">Publish Free Donation</button>
        </form>
      </Modal>
    </div>
  );
};
