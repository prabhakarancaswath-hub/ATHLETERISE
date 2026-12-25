import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_MESSAGES, type DemoMessageThread } from '../data/ecosystemData';

export interface SponsorAppRecord {
  sponsorId: string;
  sponsorName: string;
  title: string;
  status: 'Submitted [DEMO]' | 'Under Review [DEMO]';
  submittedAt: string;
  note: string;
}

export interface OpportunityAppRecord {
  opportunityId: string;
  title: string;
  status: 'Tracked [DEMO]' | 'Submitted [DEMO]';
  submittedAt: string;
}

export interface EditableAthleteProfile {
  name: string;
  primarySport: string;
  discipline: string;
  location: string;
  education: string;
  bio: string;
  sponsorshipInterests: string[];
  certifications: string[];
  isPublic: boolean;
  hideContact: boolean;
  guardianAssisted: boolean;
}

export interface DashboardWidgetConfig {
  showActivity: boolean;
  showCompetitions: boolean;
  showCoaches: boolean;
  showFacilities: boolean;
  showSponsors: boolean;
  showScholarships: boolean;
}

interface EcosystemContextValue {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  followedAthleteIds: string[];
  toggleFollowAthlete: (id: string, name: string) => void;
  networkRequestedIds: string[];
  sendNetworkRequest: (id: string, name: string) => void;
  savedSponsorIds: string[];
  toggleSaveSponsor: (id: string, name?: string) => void;
  sponsorApps: SponsorAppRecord[];
  submitSponsorApp: (rec: Omit<SponsorAppRecord, 'status' | 'submittedAt'>) => void;
  guarantorRequestedIds: string[];
  requestGuarantorInfo: (id: string, name: string) => void;
  checkedDocs: string[];
  toggleDocCheck: (id: string) => void;
  savedCoachIds: string[];
  toggleSaveCoach: (id: string, name?: string) => void;
  coachRequestedIds: string[];
  requestCoachConsultation: (id: string, name: string) => void;
  savedFacilityIds: string[];
  toggleSaveFacility: (id: string, name?: string) => void;
  savedOpportunityIds: string[];
  toggleSaveOpportunity: (id: string, title?: string) => void;
  opportunityApps: OpportunityAppRecord[];
  submitOpportunityApp: (opportunityId: string, title: string) => void;
  threads: DemoMessageThread[];
  sendMessage: (threadId: string, text: string) => void;
  athleteProfile: EditableAthleteProfile;
  updateAthleteProfile: (patch: Partial<EditableAthleteProfile>) => void;
  widgets: DashboardWidgetConfig;
  toggleWidget: (key: keyof DashboardWidgetConfig) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const DEFAULT_PROFILE: EditableAthleteProfile = {
  name: 'Arjun Karthik [DEMO]',
  primarySport: 'Athletics',
  discipline: '100m & 200m Sprint',
  location: 'Melur, Madurai District',
  education: 'B.Sc Physics (2nd Year) · Sample Profile',
  bio: 'Grassroots sprinter from a small-town track circle working toward district and state pathway qualification while completing university studies.',
  sponsorshipInterests: ['Running footwear', 'Competition travel aid', 'Certified sprint coaching'],
  certifications: ['School Athletics Participation [DEMO]', 'Safe-Sport Youth Orientation [DEMO]'],
  isPublic: true,
  hideContact: true,
  guardianAssisted: false,
};

const DEFAULT_WIDGETS: DashboardWidgetConfig = {
  showActivity: true,
  showCompetitions: true,
  showCoaches: true,
  showFacilities: true,
  showSponsors: true,
  showScholarships: true,
};

const STORAGE_KEY = 'athletix_ecosystem_state_v2';

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

export const EcosystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useState<any>(() => readStore())[0];

  const [searchOpen, setSearchOpen] = useState(false);
  const [followedAthleteIds, setFollowedAthleteIds] = useState<string[]>(initial.followedAthleteIds ?? ['ath-n1']);
  const [networkRequestedIds, setNetworkRequestedIds] = useState<string[]>(initial.networkRequestedIds ?? []);
  const [savedSponsorIds, setSavedSponsorIds] = useState<string[]>(initial.savedSponsorIds ?? ['esp-1']);
  const [sponsorApps, setSponsorApps] = useState<SponsorAppRecord[]>(initial.sponsorApps ?? []);
  const [guarantorRequestedIds, setGuarantorRequestedIds] = useState<string[]>(initial.guarantorRequestedIds ?? []);
  const [checkedDocs, setCheckedDocs] = useState<string[]>(initial.checkedDocs ?? ['doc-1']);
  const [savedCoachIds, setSavedCoachIds] = useState<string[]>(initial.savedCoachIds ?? ['cm-1']);
  const [coachRequestedIds, setCoachRequestedIds] = useState<string[]>(initial.coachRequestedIds ?? []);
  const [savedFacilityIds, setSavedFacilityIds] = useState<string[]>(initial.savedFacilityIds ?? ['fac-d1']);
  const [savedOpportunityIds, setSavedOpportunityIds] = useState<string[]>(initial.savedOpportunityIds ?? ['op-1']);
  const [opportunityApps, setOpportunityApps] = useState<OpportunityAppRecord[]>(initial.opportunityApps ?? []);
  const [threads, setThreads] = useState<DemoMessageThread[]>(initial.threads ?? INITIAL_MESSAGES);
  const [athleteProfile, setAthleteProfile] = useState<EditableAthleteProfile>({
    ...DEFAULT_PROFILE,
    ...(initial.athleteProfile ?? {}),
  });
  const [widgets, setWidgets] = useState<DashboardWidgetConfig>({
    ...DEFAULT_WIDGETS,
    ...(initial.widgets ?? {}),
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Global keyboard shortcut Cmd+K / Ctrl+K for SearchPanel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          followedAthleteIds,
          networkRequestedIds,
          savedSponsorIds,
          sponsorApps,
          guarantorRequestedIds,
          checkedDocs,
          savedCoachIds,
          coachRequestedIds,
          savedFacilityIds,
          savedOpportunityIds,
          opportunityApps,
          threads,
          athleteProfile,
          widgets,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    followedAthleteIds,
    networkRequestedIds,
    savedSponsorIds,
    sponsorApps,
    guarantorRequestedIds,
    checkedDocs,
    savedCoachIds,
    coachRequestedIds,
    savedFacilityIds,
    savedOpportunityIds,
    opportunityApps,
    threads,
    athleteProfile,
    widgets,
  ]);

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    id: string,
    addedMsg: string,
    removedMsg: string
  ) => {
    setter((prev) => {
      const has = prev.includes(id);
      showToast(has ? removedMsg : addedMsg);
      return has ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const toggleFollowAthlete = (id: string, name: string) =>
    toggleItem(setFollowedAthleteIds, id, `Following ${name} (demo)`, `Unfollowed ${name}`);

  const sendNetworkRequest = (id: string, name: string) => {
    setNetworkRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    showToast(`Connection request sent to ${name} (contact stays private until accepted).`);
  };

  const toggleSaveSponsor = (id: string, name = 'sponsor') =>
    toggleItem(setSavedSponsorIds, id, `Saved ${name} to shortlist`, `Removed ${name} from shortlist`);

  const submitSponsorApp = (rec: Omit<SponsorAppRecord, 'status' | 'submittedAt'>) => {
    setSponsorApps((prev) => [
      {
        ...rec,
        status: 'Submitted [DEMO]',
        submittedAt: new Date().toLocaleDateString(),
      },
      ...prev.filter((a) => a.sponsorId !== rec.sponsorId),
    ]);
    showToast(`Demo expression of interest submitted to ${rec.sponsorName}.`);
  };

  const requestGuarantorInfo = (id: string, name: string) => {
    setGuarantorRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    showToast(`Support checklist inquiry logged with ${name} [DEMO].`);
  };

  const toggleDocCheck = (id: string) => {
    setCheckedDocs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSaveCoach = (id: string, name = 'coach') =>
    toggleItem(setSavedCoachIds, id, `Saved ${name}`, `Removed ${name}`);

  const requestCoachConsultation = (id: string, name: string) => {
    setCoachRequestedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    showToast(`Demo consultation request sent to ${name}.`);
  };

  const toggleSaveFacility = (id: string, name = 'facility') =>
    toggleItem(setSavedFacilityIds, id, `Saved ${name}`, `Removed ${name}`);

  const toggleSaveOpportunity = (id: string, title = 'opportunity') =>
    toggleItem(setSavedOpportunityIds, id, `Saved "${title}"`, `Removed "${title}"`);

  const submitOpportunityApp = (opportunityId: string, title: string) => {
    setOpportunityApps((prev) => [
      {
        opportunityId,
        title,
        status: 'Tracked [DEMO]',
        submittedAt: new Date().toLocaleDateString(),
      },
      ...prev.filter((a) => a.opportunityId !== opportunityId),
    ]);
    showToast(`Added "${title}" to your application tracker.`);
  };

  const sendMessage = (threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setThreads((prev) =>
      prev.map((th) =>
        th.id !== threadId
          ? th
          : {
              ...th,
              preview: clean,
              updatedAt: 'Just now',
              messages: [
                ...th.messages,
                {
                  id: `m-${Date.now()}`,
                  from: 'me',
                  text: clean,
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
                {
                  id: `r-${Date.now() + 1}`,
                  from: 'them',
                  text: '[Demo Auto-Reply] Thanks for your message! In a connected version, verified coaches or coordinators reply directly here.',
                  time: 'Just now',
                },
              ],
            }
      )
    );
  };

  const updateAthleteProfile = (patch: Partial<EditableAthleteProfile>) => {
    setAthleteProfile((prev) => ({ ...prev, ...patch }));
    showToast('Profile preferences saved locally.');
  };

  const toggleWidget = (key: keyof DashboardWidgetConfig) => {
    setWidgets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <EcosystemContext.Provider
      value={{
        searchOpen,
        setSearchOpen,
        followedAthleteIds,
        toggleFollowAthlete,
        networkRequestedIds,
        sendNetworkRequest,
        savedSponsorIds,
        toggleSaveSponsor,
        sponsorApps,
        submitSponsorApp,
        guarantorRequestedIds,
        requestGuarantorInfo,
        checkedDocs,
        toggleDocCheck,
        savedCoachIds,
        toggleSaveCoach,
        coachRequestedIds,
        requestCoachConsultation,
        savedFacilityIds,
        toggleSaveFacility,
        savedOpportunityIds,
        toggleSaveOpportunity,
        opportunityApps,
        submitOpportunityApp,
        threads,
        sendMessage,
        athleteProfile,
        updateAthleteProfile,
        widgets,
        toggleWidget,
        toast,
        showToast,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
};

export function useEcosystem() {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
