import { useState, useEffect, useCallback } from 'react';
import { Send, Music, ShieldCheck, LogOut, Loader2, Calendar, CheckCircle2, Upload, BookOpen, LayoutDashboard, MessageSquare, LineChart, Star } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { toast } from 'sonner';
import { GlassCard } from './glass-card';
import { DuaManagement } from './dua-management';
import { AnalyticsDashboard } from './analytics-dashboard';
import { CommunityManagement } from './community-management';
import { ImportantDates } from './important-dates';

export function AdminView() {
    const [activeTab, setActiveTab] = useState('analytics');
    const [broadcast, setBroadcast] = useState({ title: '', message: '' });
    const [history, setHistory] = useState([]);
    const [tarawihList, setTarawihList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploadingId, setUploadingId] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            const [notifsRes, tarawihRes] = await Promise.all([
                fetch('/api/admin/notifications'),
                fetch('/api/admin/tarawih')
            ]);
            const notifs = await notifsRes.json();
            const tarawih = await tarawihRes.json();
            setHistory(notifs.data || []);
            setTarawihList(tarawih.data || []);
        } catch (err) {
            console.error('Fetch error:', err);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'notifications') fetchData();
    }, [fetchData, activeTab]);

    const handleLogout = () => {
        auth.signOut();
        toast.success('Signed out');
    };

    const handleSendBroadcast = async (e) => {
        e.preventDefault();
        if (!broadcast.title || !broadcast.message) return;
        setLoading(true);
        try {
            const res = await fetch('/api/admin/notifications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(broadcast)
            });
            const result = await res.json();
            if (res.ok) {
                toast.success('Broadcast sent successfully!');
                setBroadcast({ title: '', message: '' });
                fetchData();
            } else {
                toast.error(`Server Error: ${result.error || 'Unknown'}`);
            }
        } catch (err) {
            toast.error(`Network Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleAudioUpload = async (day, para, file) => {
        if (!file) return;
        setUploadingId(day);
        const formData = new FormData();
        formData.append('audio', file);
        formData.append('day', day);
        formData.append('para', para);

        try {
            const res = await fetch('/api/admin/tarawih', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();
            if (res.ok) {
                toast.success(`Para ${para} updated!`);
                fetchData();
            } else {
                toast.error(`Error: ${result.error}`);
            }
        } catch (err) {
            toast.error('Upload failed');
        } finally {
            setUploadingId(null);
        }
    };

    const NAV_ITEMS = [
        { id: 'analytics', label: 'Analytics', icon: LineChart },
        { id: 'notifications', label: 'Broadcast', icon: Send },
        { id: 'tarawih', label: 'Tarawih', icon: Music },
        { id: 'duas', label: 'Duas', icon: BookOpen },
        { id: 'dates', label: 'Dates', icon: Star },
        { id: 'community', label: 'Community', icon: MessageSquare },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'analytics': return <AnalyticsDashboard />;
            case 'notifications': return (
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 space-y-6">
                        <GlassCard glow="gold">
                            <div className="flex items-center gap-3 mb-6">
                                <Send className="text-primary" />
                                <h2 className="text-lg font-bold">New Broadcast</h2>
                            </div>
                            <form onSubmit={handleSendBroadcast} className="flex flex-col gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs text-muted-foreground uppercase font-bold">Title</label>
                                    <input
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm"
                                        placeholder="Ramadan Mubarak!"
                                        value={broadcast.title}
                                        onChange={e => setBroadcast(prev => ({ ...prev, title: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs text-muted-foreground uppercase font-bold">Message</label>
                                    <textarea
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 h-32 resize-none text-sm"
                                        placeholder="Wishing everyone a blessed Ramadan..."
                                        value={broadcast.message}
                                        onChange={e => setBroadcast(prev => ({ ...prev, message: e.target.value }))}
                                        required
                                    />
                                </div>
                                <button
                                    disabled={loading}
                                    className="w-full bg-primary text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 shadow-lg shadow-primary/20"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                                    Send to All Devices
                                </button>
                            </form>
                        </GlassCard>
                    </div>
                    <div className="lg:col-span-2">
                        <GlassCard className="h-full">
                            <div className="flex items-center gap-3 mb-4">
                                <Calendar className="text-primary" size={20} />
                                <h2 className="text-sm font-bold uppercase text-muted-foreground">Recent Sent</h2>
                            </div>
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                                {history.map(item => (
                                    <div key={item.id} className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
                                        <h4 className="text-sm font-bold text-foreground">{item.title}</h4>
                                        <p className="text-xs text-muted-foreground line-clamp-2">{item.message}</p>
                                        <span className="text-[10px] text-primary/60">{new Date(item.timestamp).toLocaleString()}</span>
                                    </div>
                                ))}
                                {history.length === 0 && <p className="text-xs text-center py-10 text-muted-foreground">No history found</p>}
                            </div>
                        </GlassCard>
                    </div>
                </div>
            );
            case 'tarawih': return (
                <GlassCard className="h-full">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <Music className="text-primary" />
                            <h2 className="text-xl font-bold">Tarawih Management</h2>
                        </div>
                        <span className="text-xs text-muted-foreground">Cloudinary Audio Sync</span>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
                        {tarawihList.map(item => (
                            <div key={item.day} className={`p-4 rounded-2xl border transition-all ${item.audioUrl ? 'bg-primary/5 border-primary/20' : 'bg-white/5 border-white/5'}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <span className="text-[10px] uppercase font-bold text-muted-foreground">Day {item.day}</span>
                                        <h4 className="font-bold">Para {item.para}</h4>
                                    </div>
                                    {item.audioUrl && <CheckCircle2 className="text-emerald size-5" />}
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="flex-1">
                                        <input type="file" accept="audio/*" className="hidden" onChange={(e) => handleAudioUpload(item.day, item.para, e.target.files[0])} />
                                        <div className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${uploadingId === item.day ? 'bg-muted border-white/10' : 'hover:bg-primary hover:text-black border-primary/30 text-primary-foreground'}`}>
                                            {uploadingId === item.day ? <Loader2 className="animate-spin" size={14} /> : <Upload size={14} />}
                                            {item.audioUrl ? 'Replace Audio' : 'Upload Audio'}
                                        </div>
                                    </label>
                                    {item.audioUrl && (
                                        <a href={item.audioUrl} target="_blank" rel="noreferrer" className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
                                            <Music size={14} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            );
            case 'duas': return <DuaManagement />;
            case 'dates': return <ImportantDates />;
            case 'community': return <CommunityManagement />;
            default: return null;
        }
    };

    return (
        <div className="min-h-screen p-4 md:p-6 max-w-7xl mx-auto space-y-8">
            <header className="flex flex-col lg:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-3">
                    <ShieldCheck size={32} className="text-primary" />
                    <h1 className="text-2xl font-bold">Admin Super Panel</h1>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/5">
                    {NAV_ITEMS.map(item => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${activeTab === item.id ? 'bg-primary text-black font-bold shadow-lg shadow-primary/20' : 'hover:bg-white/5 text-muted-foreground'}`}
                            >
                                <Icon size={18} />
                                {item.label}
                            </button>
                        );
                    })}
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-muted-foreground text-sm"
                >
                    <LogOut size={18} />
                    Sign Out
                </button>
            </header>

            <main>
                {renderContent()}
            </main>
        </div>
    );
}
