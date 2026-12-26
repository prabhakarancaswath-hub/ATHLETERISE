import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Bot,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Dumbbell,
  HeartPulse,
  Loader2,
  MessageSquare,
  Play,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSmartBand } from '../context/SmartBandContext';
import { apiFetch } from '../lib/api';
import {
  COACH_REVIEWED_RESOURCES,
  DEMO_TRAINING_SESSIONS,
  RISECOACH_DEMO_QA,
} from '../data/sportsTechMockData';
import type { Sport, TrainingPlan } from '../types';
import { DemoBadge, PageHeader } from '../components/UI';

type Tab = 'risecoach' | 'plan' | 'video' | 'chat';

const QUICK_PROMPTS: Record<string, string[]> = {
  en: [
    'How can I improve my running speed?',
    'What drills should I practice today?',
    'How do I prepare for district-level competitions?',
    'Where can I find a nearby free sports ground?',
    'What scholarships are available?',
    'Which basic equipment do I need?',
  ],
  ta: [
    'என் ஓட்ட வேகத்தை எப்படி மேம்படுத்துவது?',
    'இன்று நான் என்ன பயிற்சிகள் செய்ய வேண்டும்?',
    'மாவட்ட அளவிலான போட்டிகளுக்கு எப்படித் தயாராவது?',
    'அருகிலுள்ள இலவச விளையாட்டு மைதானம் எங்கே உள்ளது?',
    'எந்த அரசு உதவித்தொகைகள் உள்ளன?',
  ],
  hi: [
    'मैं अपनी दौड़ की गति कैसे सुधारूँ?',
    'आज मुझे कौन से ड्रिल्स करने चाहिए?',
    'जिला स्तरीय प्रतियोगिताओं की तैयारी कैसे करूँ?',
    'नज़दीकी मुफ़्त खेल मैदान कहाँ मिलेगा?',
    'कौन सी छात्रवृत्तियाँ उपलब्ध हैं?',
  ],
};

function computeAngleDeg(a: any, b: any, c: any): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let deg = Math.abs((radians * 180) / Math.PI);
  if (deg > 180) deg = 360 - deg;
  return deg;
}

export const AICoachPage: React.FC = () => {
  const { user } = useAuth();
  const { band } = useSmartBand();
  const [params] = useSearchParams();
  const initialTab = (params.get('tab') as Tab) || 'risecoach';
  const [tab, setTab] = useState<Tab>(['risecoach', 'plan', 'video', 'chat'].includes(initialTab) ? initialTab : 'risecoach');
  const [sports, setSports] = useState<Sport[]>([]);
  const [aiStatus, setAiStatus] = useState<any>(null);

  // RiseCoach predefined local mock chat state (persisted in localStorage, zero external LLM required!)
  const [rcInput, setRcInput] = useState('');
  const [rcMessages, setRcMessages] = useState<{ id: number; role: 'user' | 'assistant'; content: string }[]>(() => {
    try {
      const saved = localStorage.getItem('athletix_risecoach_history');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [
      {
        id: 1,
        role: 'assistant',
        content:
          'Welcome to RiseCoach AI! Pick a suggested prompt or ask about your 200m progression, weekly training summary, recovery education, or SmartBand demo status.\n\nAI DEMONSTRATION MODE – NOT CONNECTED TO A LIVE AI MODEL.',
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('athletix_risecoach_history', JSON.stringify(rcMessages.slice(-24)));
    } catch {
      // ignore
    }
  }, [rcMessages]);

  // Plan state
  const [planForm, setPlanForm] = useState({
    sport_slug: params.get('sport') || user?.profile?.primary_sport || 'athletics',
    experience_level: user?.profile?.training_level || 'beginner',
    weekly_days: 4,
    available_equipment: 'Bodyweight / open ground only',
    goal: 'Build strong fundamentals, speed, and competition confidence',
  });
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [activePlan, setActivePlan] = useState<TrainingPlan | null>(null);
  const [generating, setGenerating] = useState(false);

  // Session Logger
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionForm, setSessionForm] = useState({
    drill_name: 'Sprint Technique & Core Circuit',
    duration_minutes: 35,
    rpe: 6,
    notes: '',
  });
  const [logMsg, setLogMsg] = useState('');

  // Video Analyzer state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const motionHistoryRef = useRef<number[]>([]);
  const phaseRef = useRef<'up' | 'down'>('up');
  const anglesRef = useRef<number[]>([]);

  const [exerciseType, setExerciseType] = useState<'squat' | 'pushup' | 'running'>('squat');
  const [analyzing, setAnalyzing] = useState(false);
  const [poseMode, setPoseMode] = useState<'idle' | 'mediapipe' | 'motion_fallback'>('idle');
  const [repCount, setRepCount] = useState(0);
  const [liveAngle, setLiveAngle] = useState<number | null>(null);
  const [liveFeedback, setLiveFeedback] = useState('Start your camera or upload a short clip to begin movement analysis.');
  const [savedAnalyses, setSavedAnalyses] = useState<any[]>([]);
  const [sessionStartMs, setSessionStartMs] = useState<number>(0);

  // Chat state
  const [lang, setLang] = useState<'en' | 'ta' | 'hi'>('en');
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [sendingChat, setSendingChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    apiFetch<{ sports: Sport[] }>('/sports').then((r) => setSports(r.sports)).catch(() => {});
    apiFetch('/ai/status').then(setAiStatus).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    apiFetch('/ai/training-plans').then((r) => {
      setPlans(r.plans || []);
      if (r.plans?.[0]) setActivePlan(r.plans[0]);
    });
    apiFetch('/ai/sessions').then((r) => setSessions(r.sessions || []));
    apiFetch('/ai/video-analysis').then((r) => setSavedAnalyses(r.analyses || []));
    apiFetch('/ai/chat/history').then((r) => setMessages(r.messages || []));
  }, [user?.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    return () => stopAnalysis();
  }, []);

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const created = await apiFetch<TrainingPlan>('/ai/training-plans', {
        method: 'POST',
        body: JSON.stringify(planForm),
      });
      setActivePlan(created);
      setPlans((prev) => [created, ...prev]);
    } finally {
      setGenerating(false);
    }
  };

  const handleLogSession = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/ai/sessions', {
      method: 'POST',
      body: JSON.stringify({
        ...sessionForm,
        plan_id: activePlan?.id || null,
        sport_slug: planForm.sport_slug,
      }),
    });
    setLogMsg('Training session logged! Great consistency, champion.');
    const r = await apiFetch('/ai/sessions');
    setSessions(r.sessions || []);
  };

  // --- Video Analysis Engine (MediaPipe Pose when CDN available + Optical Motion Fallback) ---
  const stopAnalysis = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setAnalyzing(false);
  };

  const runMotionLoop = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 160;
    sampleCanvas.height = 120;
    const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let localReps = 0;
    let lastTransition = 0;

    const tick = () => {
      if (!video || video.paused || video.ended) {
        if (analyzing) rafRef.current = requestAnimationFrame(tick);
        return;
      }
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Subtle HUD overlay frame
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(canvas.width * 0.2, canvas.height * 0.08, canvas.width * 0.6, canvas.height * 0.84);

      if (sCtx) {
        sCtx.drawImage(video, 0, 0, 160, 120);
        const frame = sCtx.getImageData(0, 0, 160, 120).data;
        if (prevFrameRef.current) {
          let diffSum = 0;
          let upperDiff = 0;
          let lowerDiff = 0;
          for (let i = 0; i < frame.length; i += 16) {
            const d =
              Math.abs(frame[i] - prevFrameRef.current[i]) +
              Math.abs(frame[i + 1] - prevFrameRef.current[i + 1]) +
              Math.abs(frame[i + 2] - prevFrameRef.current[i + 2]);
            diffSum += d;
            if (i < frame.length / 2) upperDiff += d;
            else lowerDiff += d;
          }
          const norm = diffSum / (frame.length / 16);
          motionHistoryRef.current.push(norm);
          if (motionHistoryRef.current.length > 60) motionHistoryRef.current.shift();

          const now = performance.now();
          if (norm > 28 && phaseRef.current === 'up' && now - lastTransition > 420) {
            phaseRef.current = 'down';
            lastTransition = now;
          } else if (norm < 16 && phaseRef.current === 'down' && now - lastTransition > 420) {
            phaseRef.current = 'up';
            localReps += 1;
            setRepCount(localReps);
            lastTransition = now;
            setLiveFeedback(
              exerciseType === 'squat'
                ? 'Controlled rep cycle detected! Keep chest tall and knees tracking over toes.'
                : exerciseType === 'pushup'
                ? 'Push-up cycle counted! Maintain a straight line from shoulders to heels.'
                : 'Stride rhythm detected! Focus on upright posture and relaxed arm swing.'
            );
          }

          // Visualize motion energy bar
          const ratio = Math.min(1, norm / 60);
          ctx.fillStyle = 'rgba(16, 185, 129, 0.85)';
          ctx.fillRect(20, canvas.height - 26, Math.max(8, ratio * (canvas.width - 40)), 10);
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '13px monospace';
          ctx.fillText(
            `Motion Balance U/L: ${(upperDiff / Math.max(1, lowerDiff)).toFixed(2)} | Mode: Local Vision`,
            20,
            28
          );
        }
        prevFrameRef.current = new Uint8ClampedArray(frame);
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const tryStartMediaPipeOrFallback = async () => {
    setPoseMode('motion_fallback');
    setLiveFeedback('Tracking movement cycles locally (attempting MediaPipe Pose enhancement)...');
    try {
      // Dynamic ESM import from official CDN for MediaPipe PoseLandmarker (no local bundle bloat)
      const visionUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
      const vision: any = await import(/* @vite-ignore */ visionUrl);
      const fileset = await vision.FilesetResolver.forVisionTasks(`${visionUrl}/wasm`);
      const landmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
      });

      setPoseMode('mediapipe');
      setLiveFeedback('MediaPipe Pose active! Ensure your full body is visible in frame.');

      let localReps = 0;
      let lastVideoTime = -1;
      const tickPose = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        if (video.currentTime !== lastVideoTime && video.readyState >= 2) {
          lastVideoTime = video.currentTime;
          const res = landmarker.detectForVideo(video, performance.now());
          const lm = res.landmarks?.[0];
          if (lm) {
            // Draw key skeleton points
            ctx.fillStyle = '#38BDF8';
            lm.forEach((p: any) => {
              ctx.beginPath();
              ctx.arc(p.x * canvas.width, p.y * canvas.height, 4, 0, Math.PI * 2);
              ctx.fill();
            });
            // Calculate joint angle depending on exercise
            const angle =
              exerciseType === 'pushup'
                ? computeAngleDeg(lm[11], lm[13], lm[15]) // Shoulder-Elbow-Wrist
                : computeAngleDeg(lm[23], lm[25], lm[27]); // Hip-Knee-Ankle
            setLiveAngle(Math.round(angle));
            anglesRef.current.push(angle);

            const downThresh = exerciseType === 'running' ? 120 : 100;
            const upThresh = exerciseType === 'running' ? 155 : 160;
            if (angle < downThresh && phaseRef.current === 'up') {
              phaseRef.current = 'down';
            } else if (angle > upThresh && phaseRef.current === 'down') {
              phaseRef.current = 'up';
              localReps += 1;
              setRepCount(localReps);
              setLiveFeedback(
                exerciseType === 'squat'
                  ? `Rep ${localReps}: Knee angle reached depth cleanly. Drive up evenly!`
                  : exerciseType === 'pushup'
                  ? `Rep ${localReps}: Good elbow extension! Keep hips neutral.`
                  : `Stride ${localReps}: Knee drive tracked. Keep shoulders relaxed.`
              );
            }
          }
        }
        rafRef.current = requestAnimationFrame(tickPose);
      };
      rafRef.current = requestAnimationFrame(tickPose);
    } catch {
      // Offline / blocked CDN — gracefully use local optical motion tracking
      setPoseMode('motion_fallback');
      setLiveFeedback('Running Local Optical-Motion Tracker (connect online for full MediaPipe skeleton landmarks).');
      runMotionLoop();
    }
  };

  const startCamera = async () => {
    setRepCount(0);
    setLiveAngle(null);
    anglesRef.current = [];
    motionHistoryRef.current = [];
    phaseRef.current = 'up';
    setSessionStartMs(Date.now());
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setAnalyzing(true);
      tryStartMediaPipeOrFallback();
    } catch {
      setLiveFeedback('Camera permission denied or unavailable. You can upload a local MP4/WebM workout video instead.');
    }
  };

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !videoRef.current) return;
    stopAnalysis();
    setRepCount(0);
    anglesRef.current = [];
    motionHistoryRef.current = [];
    phaseRef.current = 'up';
    setSessionStartMs(Date.now());
    videoRef.current.srcObject = null;
    videoRef.current.src = URL.createObjectURL(file);
    videoRef.current.play();
    setAnalyzing(true);
    tryStartMediaPipeOrFallback();
  };

  const saveVideoSession = async () => {
    const dur = Math.max(1, Math.round((Date.now() - sessionStartMs) / 1000));
    if (!user) {
      setLiveFeedback(`Local preview complete (${repCount} reps in ${dur}s). Sign in to persist reports to your profile.`);
      return;
    }
    const arr = anglesRef.current;
    const minA = arr.length ? Math.round(Math.min(...arr)) : null;
    const maxA = arr.length ? Math.round(Math.max(...arr)) : null;
    const consistency = repCount > 0 ? Math.min(96, 68 + repCount * 2.5) : 60;

    await apiFetch('/ai/video-analysis', {
      method: 'POST',
      body: JSON.stringify({
        exercise_type: exerciseType,
        rep_count: repCount,
        consistency_score: consistency,
        avg_angle_min: minA,
        avg_angle_max: maxA,
        posture_feedback: [liveFeedback],
        technique_tips: [
          'Keep movements controlled through full range of motion.',
          'Film from a side angle at waist height for best landmark accuracy.',
        ],
        source_type: poseMode === 'mediapipe' ? 'camera_mediapipe' : 'local_motion_tracker',
        duration_seconds: dur,
      }),
    });
    const r = await apiFetch('/ai/video-analysis');
    setSavedAnalyses(r.analyses || []);
    setLiveFeedback('Session saved to your training history!');
  };

  const sendChat = async (textOverride?: string) => {
    const text = (textOverride ?? chatInput).trim();
    if (!text || sendingChat) return;
    setChatInput('');
    setMessages((prev) => [...prev, { id: Date.now(), role: 'user', content: text, language: lang }]);
    setSendingChat(true);
    try {
      const res = await apiFetch('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: text, language: lang }),
      });
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', content: res.reply, language: res.language, ai_mode: res.ai_mode },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  const sendRiseCoachDemo = (promptText?: string) => {
    const q = (promptText ?? rcInput).trim();
    if (!q) return;
    setRcInput('');
    const matched = RISECOACH_DEMO_QA.find(
      (qa) => qa.question.toLowerCase() === q.toLowerCase() || q.toLowerCase().includes(qa.question.toLowerCase().split(' ')[1] || '~~~')
    );
    const lower = q.toLowerCase();
    let reply = matched?.answer;
    if (!reply) {
      if (lower.includes('200')) reply = RISECOACH_DEMO_QA[1].answer;
      else if (lower.includes('progress') || lower.includes('how am i')) reply = RISECOACH_DEMO_QA[0].answer;
      else if (lower.includes('coach') || lower.includes('discuss')) reply = RISECOACH_DEMO_QA[2].answer;
      else if (lower.includes('session') || lower.includes('history') || lower.includes('previous')) reply = RISECOACH_DEMO_QA[3].answer;
      else if (lower.includes('graph') || lower.includes('chart')) reply = RISECOACH_DEMO_QA[4].answer;
      else {
        reply =
          'This **RiseCoach Local Demo** uses predefined safe responses (no live AI model connected). Try one of the suggested questions like *"How am I progressing?"*, *"Explain my 200m performance"*, or *"What should I discuss with my coach?"*. For general wellness, always prioritize adequate sleep, balanced home meals, and qualified coach guidance.';
      }
    }
    setRcMessages((prev) => [
      ...prev,
      { id: Date.now(), role: 'user', content: q },
      { id: Date.now() + 1, role: 'assistant', content: reply },
    ]);
  };

  if (!user && tab !== 'risecoach' && tab !== 'video') {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center max-w-xl mx-auto my-8">
        <Bot className="w-12 h-12 accent-text mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-white">Sign in to save AI plans & chat history</h2>
        <p className="text-sm text-slate-400 mt-2 mb-6">
          You can still explore the <strong>RiseCoach Local Demo</strong> and <strong>Video Movement Assistant</strong> right now without signing in.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => setTab('risecoach')} className="btn-secondary">Open RiseCoach Demo</button>
          <Link to="/auth" className="btn-primary">Sign In / Register Free</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow={aiStatus?.gemini_configured ? `Gemini AI Live (${aiStatus.mode})` : 'RiseCoach Local Demo + Smart Coach Engine'}
        title="AI & RiseCoach Training Hub"
        description="Explore predefined RiseCoach mock conversations, weekly progress reports, recovery & nutrition education, safe 7-day schedules, pose/movement video analysis, and multilingual chat."
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 w-fit">
        {[
          { id: 'risecoach', label: 'RiseCoach Demo & Education', icon: Sparkles },
          { id: 'plan', label: 'Training Plan & Drills', icon: Dumbbell },
          { id: 'video', label: 'AI Video Assistant', icon: Camera },
          { id: 'chat', label: 'Live Coach Chat (EN/தமிழ்/हिन्दी)', icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as Tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                tab === t.id ? 'accent-bg-soft border' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 0: RiseCoach Local Predefined Demo & Education Hub */}
      {tab === 'risecoach' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/25 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-200">
            <span className="inline-flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <strong>AI DEMONSTRATION MODE – NOT CONNECTED TO A LIVE AI MODEL.</strong> Educational, coach-supervised guidance only — no medical advice, extreme workouts, or restrictive diets.
            </span>
            <DemoBadge label="DEMO AI MODE" />
          </div>

          <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 px-4 py-2.5 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Shared SmartBand Telemetry:</strong>{' '}
              {band.demoMode
                ? `Simulated ${band.latestReading?.heartRateBpm ?? '—'} BPM · Zone: ${band.latestReading?.activityLevel ?? 'Standby'}`
                : 'Demo Mode Stopped (start in SmartBand Connect or Dashboard to preview live readings)'}
            </span>
            <Link to="/smartband" className="accent-text font-semibold hover:underline">Open SmartBand →</Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mock Chat Interface */}
            <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden flex flex-col h-[520px]">
              <div className="px-5 py-3.5 bg-[var(--bg-elevated)] border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl accent-bg-soft border flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">RiseCoach AI Preview</p>
                    <p className="text-[11px] text-amber-300">Predefined Local Conversations (Demo)</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {rcMessages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed ${
                        m.role === 'user' ? 'accent-bg-soft border font-medium' : 'bg-[var(--bg-elevated)] border border-slate-800 text-slate-200'
                      }`}
                    >
                      {m.content.replace(/\*\*/g, '').replace(/\*(.*?)\*/g, '$1').replace(/(^|\s)_(.*?)_/g, '$1$2')}
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendRiseCoachDemo();
                }}
                className="p-3 bg-[var(--bg-elevated)] border-t border-slate-800 flex gap-2"
              >
                <input
                  value={rcInput}
                  onChange={(e) => setRcInput(e.target.value)}
                  placeholder="Ask e.g. 'Explain my 200m performance'..."
                  className="input-dark flex-1 !text-xs"
                />
                <button type="submit" className="btn-primary !py-2 !px-4 !text-xs">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* Suggested Questions + Weekly Summary + History */}
            <div className="lg:col-span-5 space-y-4">
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 accent-text" />
                  Suggested Questions
                </h3>
                <div className="flex flex-col gap-2">
                  {RISECOACH_DEMO_QA.map((qa) => (
                    <button
                      key={qa.question}
                      onClick={() => sendRiseCoachDemo(qa.question)}
                      className="text-left px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 hover:border-lime-400/50 text-xs font-medium text-slate-200 transition"
                    >
                      {qa.question}
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-5">
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Weekly Progress Report [DEMO]
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center text-xs my-3">
                  <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5 border border-slate-800">
                    <p className="font-mono font-bold text-lg text-white">4</p>
                    <p className="text-[10px] text-slate-400">Sessions</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5 border border-slate-800">
                    <p className="font-mono font-bold text-lg accent-text">165m</p>
                    <p className="text-[10px] text-slate-400">Active Time</p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5 border border-slate-800">
                    <p className="font-mono font-bold text-lg text-emerald-400">2</p>
                    <p className="text-[10px] text-slate-400">Rest Days</p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Healthy balance between skill sessions, strength work, and dedicated recovery days.
                </p>
              </div>
            </div>
          </div>

          {/* Training History Panel */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 accent-text" />
              Recent Training History Panel [DEMO]
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DEMO_TRAINING_SESSIONS.map((s) => (
                <div key={s.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3.5 text-xs">
                  <div className="flex justify-between text-slate-400 font-mono mb-1">
                    <span>{s.date}</span>
                    <span className="accent-text font-bold">{s.duration}m</span>
                  </div>
                  <p className="font-bold text-white">{s.drill}</p>
                  <p className="text-slate-400 mt-1">{s.sport} · {s.effort}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Coach Feedback Section */}
          <div className="glass-panel rounded-2xl p-5 border-emerald-500/20">
            <h3 className="text-sm font-bold text-white mb-2">Coach-Supervised Feedback Snapshot [DEMO]</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              "Consistent sleep, smooth warm-ups, and patience between hard sprint days are driving steady progress on your sample 100m/200m curve. Before raising weekly intensity, review fatigue and posture together with your qualified coach or guardian."
            </p>
            <p className="text-[11px] text-emerald-400 mt-2 font-semibold">— Fictional Demo Coach Note (Illustrative Example)</p>
          </div>

          {/* Coach-Reviewed Resources: Recovery & General Sports Nutrition Education */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COACH_REVIEWED_RESOURCES.map((res) => (
              <div key={res.title} className="glass-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider accent-text">
                    <BookOpen className="w-3.5 h-3.5" /> {res.category}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold">
                    {res.tag}
                  </span>
                </div>
                <h4 className="font-bold text-white text-base">{res.title}</h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{res.summary}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: Personalized Plan + Session Logger */}
      {tab === 'plan' && user && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-6">
            <form onSubmit={handleGeneratePlan} className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Generate Weekly Plan
              </h3>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Sport</label>
                <select value={planForm.sport_slug} onChange={(e) => setPlanForm({ ...planForm, sport_slug: e.target.value })} className="input-dark">
                  {sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Experience</label>
                  <select value={planForm.experience_level} onChange={(e) => setPlanForm({ ...planForm, experience_level: e.target.value })} className="input-dark">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Days / Week</label>
                  <select value={planForm.weekly_days} onChange={(e) => setPlanForm({ ...planForm, weekly_days: Number(e.target.value) })} className="input-dark">
                    {[3, 4, 5, 6].map((d) => <option key={d} value={d}>{d} days</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Available Equipment</label>
                <input value={planForm.available_equipment} onChange={(e) => setPlanForm({ ...planForm, available_equipment: e.target.value })} className="input-dark" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Goal</label>
                <textarea rows={2} value={planForm.goal} onChange={(e) => setPlanForm({ ...planForm, goal: e.target.value })} className="input-dark" />
              </div>
              <button type="submit" disabled={generating} className="btn-primary w-full">
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Build Safe Training Plan
              </button>
            </form>

            <form onSubmit={handleLogSession} className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="font-bold text-white flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-sky-400" />
                Log Completed Session
              </h3>
              <input required value={sessionForm.drill_name} onChange={(e) => setSessionForm({ ...sessionForm, drill_name: e.target.value })} placeholder="Drill / Workout Name" className="input-dark" />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Minutes</label>
                  <input type="number" min={5} max={240} value={sessionForm.duration_minutes} onChange={(e) => setSessionForm({ ...sessionForm, duration_minutes: Number(e.target.value) })} className="input-dark" />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Effort (RPE 1-10)</label>
                  <input type="number" min={1} max={10} value={sessionForm.rpe} onChange={(e) => setSessionForm({ ...sessionForm, rpe: Number(e.target.value) })} className="input-dark" />
                </div>
              </div>
              <button type="submit" className="btn-emerald w-full !text-xs">Log Session</button>
              {logMsg && <p className="text-xs text-emerald-300">{logMsg}</p>}
            </form>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {!activePlan ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
                <Dumbbell className="w-10 h-10 text-sky-400 mx-auto mb-3" />
                <p className="text-white font-semibold">Generate your first personalized 7-day plan</p>
                <p className="text-xs mt-1">Includes warm-ups, step-by-step drills, rest days, and youth/load safety reminders.</p>
              </div>
            ) : (
              <>
                <div className="glass-panel rounded-2xl p-6 border-sky-400/20">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-xl font-bold text-white">{activePlan.title}</h3>
                      <p className="text-xs text-slate-400">Goal: {activePlan.goal}</p>
                    </div>
                    <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-800 text-sky-300 border border-slate-700">
                      {activePlan.generated_by}
                    </span>
                  </div>
                  <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 text-xs text-amber-200 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{activePlan.safety_notes}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activePlan.schedule.map((d) => (
                    <div
                      key={d.day}
                      className={`glass-panel rounded-2xl p-4 ${
                        d.type === 'rest' ? 'border-emerald-500/25 bg-emerald-950/15' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-white">{d.day}</h4>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          d.type === 'rest'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : d.type === 'recovery_active'
                            ? 'bg-cyan-500/20 text-cyan-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}>
                          {d.intensity}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-sky-300 mb-3">
                        {d.focus} {d.estimated_minutes > 0 ? `· ${d.estimated_minutes} min` : ''}
                      </p>
                      <div className="space-y-2.5">
                        {d.drills.map((dr, idx) => (
                          <div key={idx} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3">
                            <div className="flex justify-between text-xs font-semibold text-slate-200">
                              <span>{dr.name}</span>
                              <span className="text-slate-400 font-mono">{dr.duration}</span>
                            </div>
                            <ul className="mt-1.5 space-y-1 text-[11px] text-slate-400 list-disc list-inside">
                              {dr.steps.map((st, si) => <li key={si}>{st}</li>)}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {sessions.length > 0 && (
              <div className="glass-panel rounded-2xl p-5">
                <h4 className="font-bold text-white text-sm mb-3">Recent Completed Sessions</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {sessions.slice(0, 6).map((s) => (
                    <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-slate-800 text-xs">
                      <div>
                        <p className="font-semibold text-white">{s.drill_name}</p>
                        <p className="text-slate-400">{s.completed_date} · RPE {s.rpe}/10</p>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold">{s.duration_minutes}m</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AI Video Training Assistant */}
      {tab === 'video' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 glass-panel rounded-2xl p-5 space-y-4">
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 text-xs text-amber-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Training assistance only:</strong> This browser-based pose/motion analyzer is not professional medical diagnosis or certified coaching. Stop immediately if you experience pain.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(['squat', 'pushup', 'running'] as const).map((ex) => (
                  <button
                    key={ex}
                    onClick={() => {
                      setExerciseType(ex);
                      setRepCount(0);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                      exerciseType === ex ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {ex === 'pushup' ? 'Push-Ups' : ex === 'running' ? 'Running Form' : 'Squats'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {!analyzing ? (
                  <button onClick={startCamera} className="btn-primary !py-2 !px-3.5 !text-xs">
                    <Play className="w-3.5 h-3.5" /> Start Camera
                  </button>
                ) : (
                  <button onClick={stopAnalysis} className="btn-secondary !py-2 !px-3.5 !text-xs text-rose-300">
                    <Square className="w-3.5 h-3.5" /> Stop
                  </button>
                )}
                <label className="btn-secondary !py-2 !px-3.5 !text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Upload Video
                  <input type="file" accept="video/*" className="hidden" onChange={handleVideoFile} />
                </label>
                {repCount > 0 && (
                  <button onClick={saveVideoSession} className="btn-emerald !py-2 !px-3.5 !text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Save Report
                  </button>
                )}
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-slate-700">
              <video ref={videoRef} playsInline muted className="hidden" />
              <canvas ref={canvasRef} className="w-full h-full object-contain" />
              {!analyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                  <Camera className="w-12 h-12 text-sky-400/70 mb-3" />
                  <p className="text-sm font-semibold text-white">Ready for movement analysis</p>
                  <p className="text-xs mt-1 max-w-sm">
                    Place your phone on a steady surface sideways to your body so joints are clearly visible.
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3 text-center">
                <p className="text-[11px] uppercase text-slate-400">Reps / Strides</p>
                <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{repCount}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3 text-center">
                <p className="text-[11px] uppercase text-slate-400">Live Joint Angle</p>
                <p className="text-2xl font-bold font-mono text-sky-300 mt-1">{liveAngle != null ? `${liveAngle}°` : '—'}</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3 text-center">
                <p className="text-[11px] uppercase text-slate-400">Engine Mode</p>
                <p className="text-xs font-bold text-slate-200 mt-2 uppercase">
                  {poseMode === 'mediapipe' ? 'MediaPipe Pose' : poseMode === 'motion_fallback' ? 'Local Vision' : 'Standby'}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-sky-500/10 border border-sky-400/25 p-3.5 text-sm text-sky-100">
              <strong className="text-sky-300">Live Feedback:</strong> {liveFeedback}
            </div>
          </div>

          <div className="lg:col-span-4 glass-panel rounded-2xl p-5">
            <h3 className="font-bold text-white flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-emerald-400" />
              Saved Movement History ({savedAnalyses.length})
            </h3>
            {savedAnalyses.length === 0 ? (
              <p className="text-xs text-slate-400">No video sessions saved yet. Analyze a workout and click "Save Report" to compare consistency over time.</p>
            ) : (
              <div className="space-y-2.5">
                {savedAnalyses.map((a) => (
                  <div key={a.id} className="rounded-xl bg-[var(--bg-elevated)] border border-slate-800 p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white uppercase">{a.exercise_type}</span>
                      <span className="font-mono text-emerald-400 font-bold">{a.rep_count} reps</span>
                    </div>
                    <p className="text-slate-400 mt-1">
                      Consistency: {Math.round(a.consistency_score)}% · {a.duration_seconds}s
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Multilingual AI Training Assistant Chatbot */}
      {tab === 'chat' && user && (
        <div className="glass-panel rounded-2xl overflow-hidden flex flex-col h-[640px]">
          <div className="px-5 py-3.5 bg-[var(--bg-elevated)] border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">ATHLETIX AI Training Mentor</p>
                <p className="text-[11px] text-emerald-400">
                  {aiStatus?.gemini_configured ? `Live Gemini (${aiStatus.mode})` : 'Smart Local Coach Engine (Offline-ready)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
              {[
                { code: 'en', label: 'English' },
                { code: 'ta', label: 'தமிழ்' },
                { code: 'hi', label: 'हिन्दी' },
              ].map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code as 'en' | 'ta' | 'hi')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    lang === l.code ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 && (
              <div className="text-center py-8 max-w-lg mx-auto">
                <Sparkles className="w-8 h-8 text-sky-400 mx-auto mb-2" />
                <p className="text-white font-semibold">Ask your AI Coach anything</p>
                <p className="text-xs text-slate-400 mt-1 mb-5">
                  Grounded in ATHLETIX facilities, competitions, and official government scholarships.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {QUICK_PROMPTS[lang].map((qp) => (
                    <button
                      key={qp}
                      onClick={() => sendChat(qp)}
                      className="text-xs px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-slate-200 hover:border-sky-400 transition"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white'
                      : 'bg-[var(--bg-elevated)] border border-slate-800 text-slate-200'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {sendingChat && (
              <div className="flex justify-start">
                <div className="bg-[var(--bg-elevated)] border border-slate-800 rounded-2xl px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" /> Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChat();
            }}
            className="p-4 bg-[var(--bg-elevated)] border-t border-slate-800 flex gap-2"
          >
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                lang === 'ta'
                  ? 'உங்கள் விளையாட்டு கேள்வியை தமிழ் / ஆங்கிலத்தில் கேளுங்கள்...'
                  : lang === 'hi'
                  ? 'अपना खेल सवाल यहाँ लिखें...'
                  : 'Ask about sprints, drills, nearby grounds, scholarships, or gear...'
              }
              className="input-dark flex-1"
            />
            <button type="submit" disabled={sendingChat || !chatInput.trim()} className="btn-primary !px-5">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
