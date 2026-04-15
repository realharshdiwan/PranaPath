import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, Navigation, Wind, Bell, Settings, Home, Route, BarChart2, 
  Sliders, Moon, Leaf, Zap, CloudRain, Briefcase, ArrowRight, 
  Loader2, Share2, VolumeX, CarFront, CheckCircle2, Clock
} from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const VIBES = [
  { id: 'tired', label: 'Tired', desc: 'Path: Low Sensory, Silent', icon: Moon },
  { id: 'stressed', label: 'Stressed', desc: 'Path: Parks & Greenery', icon: Leaf },
  { id: 'fresh', label: 'Need to arrive fresh', desc: 'Path: Climate Controlled', icon: Wind },
  { id: 'energetic', label: 'Energetic', desc: 'Path: Scenic High Tempo', icon: Zap },
  { id: 'rainy', label: 'Rainy day', desc: 'Path: Best Shelter Coverage', icon: CloudRain },
  { id: 'luggage', label: 'With luggage', desc: 'Path: Zero Stair/Elevator focus', icon: Briefcase },
];

interface RouteResult {
  vibeScore: number;
  action: string;
  why: string;
  fastest: { time: string; distance: string; route: string; tags: string[] };
  optimized: { time: string; distance: string; route: string; tags: string[] };
  avoidedTriggers: { title: string; desc: string; impact: string }[];
}

export default function App() {
  const [view, setView] = useState<'home' | 'analysis'>('home');
  const [start, setStart] = useState('');
  const [destination, setDestination] = useState('');
  const [vibe, setVibe] = useState('tired');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RouteResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }) + ' AM'); // Mocking AM/PM for UI consistency with screenshot
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleOptimize = async () => {
    if (!start || !destination) {
      setError('Please enter both start and destination.');
      return;
    }

    setLoading(true);
    setError(null);

    const prompt = `You are PranaPath — the first mood & energy-aware route optimizer for Bengaluru commuters.
User wants to travel from "${start}" to "${destination}" with the vibe "${vibe}".
Simulate 2026 Bengaluru data (traffic, road roughness, green cover, honk hotspots).

Respond ONLY with a valid JSON object matching this exact structure, no markdown formatting, no backticks:
{
  "vibeScore": 78,
  "action": "Take inner route via [Route Name] — +[X] mins but [Y]% less stress.",
  "why": "We've identified significant honking intensity on the main arterial road. This bypass preserves your evening focus.",
  "fastest": {
    "time": "12 min",
    "distance": "3.2 km",
    "route": "Main Road",
    "tags": ["HEAVY TRAFFIC", "HIGH NOISE"]
  },
  "optimized": {
    "time": "19 min",
    "distance": "3.8 km",
    "route": "Green Belt",
    "tags": ["AIR QUALITY+", "PARK VIEW"]
  },
  "avoidedTriggers": [
    { "title": "Continuous Honking", "desc": "Avoided 12 mins at Sony World Signal", "impact": "-15% Vibe" },
    { "title": "Bumper-to-Bumper", "desc": "Avoided 800m of heavy congestion", "impact": "-22% Vibe" }
  ]
}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-preview',
        contents: prompt,
        config: { temperature: 0.7 }
      });

      const text = response.text || '';
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson) as RouteResult;
      
      setResult(parsed);
      setView('analysis');
    } catch (err: any) {
      console.error(err);
      setError('Failed to analyze route or parse response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = result ? circumference - (result.vibeScore / 100) * circumference : circumference;

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#1A1A1A] font-sans flex overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col hidden md:flex shrink-0 z-20">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-[#046C4E] rounded-lg flex items-center justify-center text-white">
              <Wind className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">PranaPath</span>
          </div>
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold ml-11">The Atmospheric Path</p>
        </div>

        <nav className="flex-1 px-4 py-4 flex flex-col gap-2">
          <button onClick={() => setView('home')} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${view === 'home' ? 'bg-[#F0FDF4] text-[#046C4E]' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Home className="w-5 h-5" /> Home
          </button>
          <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <Route className="w-5 h-5" /> My Routes
          </button>
          <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <BarChart2 className="w-5 h-5" /> Mood History
          </button>
          <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <Sliders className="w-5 h-5" /> Settings
          </button>
        </nav>

        <div className="p-4">
          <button className="w-full py-3 rounded-xl bg-[#046C4E] text-white font-semibold text-sm hover:bg-[#03543F] transition-colors">
            Start Journey
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto relative">
        
        {/* Top Navigation */}
        <header className="h-20 px-8 flex items-center justify-between shrink-0 z-10 relative">
          <div className="flex items-center gap-8 text-sm font-medium text-gray-600">
            {view === 'home' ? (
              <>
                <button className="text-[#046C4E] font-semibold">Home</button>
                <button className="hover:text-gray-900">Route Philosophy</button>
                <button className="hover:text-gray-900">Pricing</button>
              </>
            ) : (
              <>
                <button className="text-[#046C4E] font-semibold">Explore</button>
                <button className="hover:text-gray-900">Vibes</button>
                <button className="hover:text-gray-900">Library</button>
                <button className="hover:text-gray-900">Profile</button>
              </>
            )}
          </div>
          <div className="flex items-center gap-6">
            <span className="text-sm text-gray-500">Bengaluru {time}</span>
            <div className="flex items-center gap-4 text-gray-400">
              <button className="hover:text-gray-600"><Bell className="w-5 h-5" /></button>
              <button className="hover:text-gray-600"><Settings className="w-5 h-5" /></button>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center px-8 pt-12 pb-24 max-w-5xl mx-auto w-full"
            >
              {/* Background abstract shapes could go here */}

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#046C4E]/20 bg-[#046C4E]/5 text-[#046C4E] text-xs font-bold tracking-widest uppercase mb-8">
                <div className="w-1.5 h-1.5 rounded-full bg-[#046C4E]"></div>
                Atmospheric Navigation Active
              </div>

              <h1 className="text-5xl md:text-[64px] font-bold text-center leading-tight tracking-tight text-[#1A1A1A] mb-6">
                Stop arriving drained.<br/>
                <span className="text-[#046C4E]">Arrive fresh.</span>
              </h1>

              <p className="text-lg text-gray-500 text-center max-w-2xl mb-12 leading-relaxed">
                Standard maps optimize for speed. PranaPath optimizes for your energy using environmental data and aesthetic paths.
              </p>

              {/* Search Bar */}
              <div className="w-full max-w-4xl bg-white rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.04)] p-2 flex flex-col md:flex-row items-center gap-2 mb-16 border border-gray-100">
                <div className="flex-1 flex items-center gap-3 px-6 py-3 w-full">
                  <MapPin className="w-5 h-5 text-[#046C4E]" />
                  <div className="flex flex-col flex-1">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Start Point</span>
                    <input 
                      type="text" 
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                      placeholder="Koramangala"
                      className="w-full bg-transparent border-none focus:ring-0 text-base text-gray-900 placeholder:text-gray-300 outline-none"
                    />
                  </div>
                </div>
                <div className="w-px h-10 bg-gray-200 hidden md:block"></div>
                <div className="flex-1 flex items-center gap-3 px-6 py-3 w-full">
                  <MapPin className="w-5 h-5 text-[#046C4E]" />
                  <div className="flex flex-col flex-1">
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Destination</span>
                    <input 
                      type="text" 
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="Whitefield"
                      className="w-full bg-transparent border-none focus:ring-0 text-base text-gray-900 placeholder:text-gray-300 outline-none"
                    />
                  </div>
                </div>
                <button 
                  onClick={handleOptimize}
                  disabled={loading}
                  className="w-full md:w-auto bg-[#046C4E] hover:bg-[#03543F] text-white px-8 py-4 rounded-full font-semibold transition-colors flex items-center justify-center gap-2 shrink-0 disabled:opacity-70"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Find My Vibe Route'}
                  {!loading && <ArrowRight className="w-5 h-5" />}
                </button>
              </div>

              {error && (
                <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm">
                  {error}
                </div>
              )}

              {/* Vibe Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
                {VIBES.map((v) => {
                  const Icon = v.icon;
                  const isSelected = vibe === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setVibe(v.id)}
                      className={`flex flex-col items-start p-6 rounded-3xl transition-all text-left ${
                        isSelected 
                          ? 'bg-white shadow-[0_8px_30px_rgba(0,0,0,0.08)] border-2 border-[#046C4E]' 
                          : 'bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] border-2 border-transparent hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)]'
                      }`}
                    >
                      <Icon className="w-8 h-8 text-[#046C4E] mb-6" />
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{v.label}</h3>
                      <p className="text-sm text-gray-500">{v.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Footer */}
              <footer className="w-full mt-auto pt-24 pb-8 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-gray-200/60 text-sm text-gray-500">
                <div className="flex items-center gap-4">
                  <span className="font-bold text-gray-900">PranaPath</span>
                  <span>© 2026 PranaPath. Arrive fresh.</span>
                </div>
                <div className="flex items-center gap-6">
                  <a href="#" className="hover:text-gray-900">Philosophy</a>
                  <a href="#" className="hover:text-gray-900">Privacy</a>
                  <a href="#" className="hover:text-gray-900">Terms</a>
                  <a href="#" className="hover:text-gray-900">Support</a>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white text-[10px] font-bold tracking-wider uppercase">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    Built with Gemini <span className="text-gray-300">|</span> For Prompt-War 2026
                  </div>
                </div>
              </footer>
            </motion.div>
          )}

          {view === 'analysis' && result && (
            <motion.div 
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col lg:flex-row w-full h-full"
            >
              {/* Left Map Area */}
              <div className="lg:w-1/2 bg-[#0F172A] relative overflow-hidden flex-shrink-0">
                {/* Simulated Map SVG */}
                <svg className="w-full h-full absolute inset-0" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
                  {/* Roads background */}
                  <path d="M 200 100 Q 300 400 600 700 M 100 300 Q 400 400 700 300 M 300 100 Q 400 500 200 700" fill="none" stroke="#1E293B" strokeWidth="2" opacity="0.5" />
                  
                  {/* Fast Route (Red) */}
                  <path d="M 300 250 Q 500 400 400 600" fill="none" stroke="#EF4444" strokeWidth="4" opacity="0.6" />
                  
                  {/* Vibe Route (Green) */}
                  <motion.path 
                    d="M 300 250 C 150 400, 250 600, 400 600" 
                    fill="none" 
                    stroke="#10B981" 
                    strokeWidth="6" 
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                  />
                  
                  {/* Nodes */}
                  <circle cx="300" cy="250" r="8" fill="#10B981" />
                  <circle cx="400" cy="600" r="8" fill="#F97316" />
                  
                  {/* Labels */}
                  <g transform="translate(300, 275)">
                    <rect x="-50" y="-12" width="100" height="24" rx="12" fill="#000" opacity="0.8" />
                    <text x="0" y="4" fill="#FFF" fontSize="12" textAnchor="middle" fontWeight="bold">{start.substring(0, 15)}</text>
                  </g>
                  <g transform="translate(400, 625)">
                    <rect x="-50" y="-12" width="100" height="24" rx="12" fill="#000" opacity="0.8" />
                    <text x="0" y="4" fill="#FFF" fontSize="12" textAnchor="middle" fontWeight="bold">{destination.substring(0, 15)}</text>
                  </g>
                </svg>

                <div className="absolute bottom-8 left-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 w-64">
                  <div className="flex items-center gap-3 mb-3">
                    <Leaf className="w-5 h-5 text-[#10B981]" />
                    <span className="text-white font-medium text-sm">Calm Route Active</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-[#10B981]" 
                      initial={{ width: 0 }} 
                      animate={{ width: `${result.vibeScore}%` }} 
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                </div>
              </div>

              {/* Right Content Area */}
              <div className="lg:w-1/2 bg-[#F8FAF9] p-8 lg:p-12 overflow-y-auto">
                
                <div className="flex items-start justify-between mb-10">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Route Analysis</h2>
                    <p className="text-gray-500">{start} → {destination}</p>
                  </div>
                  
                  {/* Circular Progress */}
                  <div className="relative w-24 h-24 shrink-0">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#E5E7EB" strokeWidth="8" />
                      <motion.circle 
                        cx="50" cy="50" r="45" fill="none" 
                        stroke="#046C4E" 
                        strokeWidth="8"
                        strokeLinecap="round"
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        style={{ strokeDasharray: circumference }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold text-gray-900 leading-none">{result.vibeScore}%</span>
                      <span className="text-[8px] font-bold text-[#046C4E] uppercase tracking-widest mt-1">Energy</span>
                    </div>
                  </div>
                </div>

                {/* Recommended Card */}
                <div className="bg-[#F0FDF4] border border-[#DCFCE7] rounded-3xl p-8 mb-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#046C4E]/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                  
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#046C4E] text-[10px] font-bold tracking-widest uppercase mb-6">
                    <Wind className="w-3 h-3" /> Recommended
                  </div>
                  
                  <h3 className="text-xl font-medium text-gray-900 leading-relaxed mb-4">
                    {result.action.split('—').map((part, i) => i === 0 ? <span key={i}>{part} — </span> : <strong key={i} className="font-bold">{part}</strong>)}
                  </h3>
                  
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {result.why}
                  </p>
                </div>

                {/* Comparison Cards */}
                <div className="grid grid-cols-2 gap-4 mb-10">
                  {/* Fastest */}
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
                    <div className="flex justify-between items-start mb-6">
                      <Zap className="w-5 h-5 text-gray-400" />
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Fastest</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{result.fastest.time}</div>
                    <div className="text-sm text-gray-500 mb-6">{result.fastest.distance} • {result.fastest.route}</div>
                    <div className="flex flex-wrap gap-2">
                      {result.fastest.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-1 bg-red-50 text-red-600 text-[9px] font-bold uppercase tracking-wider rounded-md">{tag}</span>
                      ))}
                    </div>
                  </div>

                  {/* Optimized */}
                  <div className="bg-white border-2 border-[#046C4E]/10 rounded-3xl p-6 shadow-[0_8px_30px_rgba(4,108,78,0.06)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-[#046C4E]/5 rounded-bl-full"></div>
                    <div className="flex justify-between items-start mb-6">
                      <Leaf className="w-5 h-5 text-[#046C4E]" />
                      <span className="text-[10px] font-bold text-[#046C4E] uppercase tracking-widest">Optimized</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">{result.optimized.time}</div>
                    <div className="text-sm text-gray-500 mb-6">{result.optimized.distance} • {result.optimized.route}</div>
                    <div className="flex flex-wrap gap-2">
                      {result.optimized.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-1 bg-[#F0FDF4] text-[#046C4E] text-[9px] font-bold uppercase tracking-wider rounded-md">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Avoided Triggers */}
                <div className="mb-10">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4">Avoided Stress Triggers</h4>
                  <div className="flex flex-col gap-3">
                    {result.avoidedTriggers.map((trigger, i) => (
                      <div key={i} className="bg-red-50/50 border border-red-100/50 rounded-2xl p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                          {i === 0 ? <VolumeX className="w-4 h-4 text-red-500" /> : <CarFront className="w-4 h-4 text-red-500" />}
                        </div>
                        <div className="flex-1">
                          <h5 className="font-semibold text-gray-900 text-sm">{trigger.title}</h5>
                          <p className="text-xs text-gray-500">{trigger.desc}</p>
                        </div>
                        <div className="text-red-500 font-bold text-sm">{trigger.impact}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                  <button className="flex-1 bg-[#046C4E] hover:bg-[#03543F] text-white py-4 rounded-full font-semibold transition-colors flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(4,108,78,0.2)]">
                    <Navigation className="w-5 h-5" /> Start Navigation
                  </button>
                  <button className="w-14 h-14 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors shrink-0 shadow-sm">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
