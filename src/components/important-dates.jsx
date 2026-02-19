import { useState, useEffect } from 'react';
import { GlassCard } from './glass-card';
import { Calendar, Plus, Trash2, Star, Info, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function ImportantDates() {
    const [dates, setDates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        date: '',
        description: '',
        type: 'Holiday'
    });

    const fetchDates = async () => {
        try {
            const res = await fetch('/api/admin/dates');
            const json = await res.json();
            setDates(json.data || []);
        } catch (err) {
            toast.error('Failed to load dates');
        }
    };

    useEffect(() => {
        fetchDates();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('/api/admin/dates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                toast.success('Date added successfully');
                setFormData({ title: '', date: '', description: '', type: 'Holiday' });
                fetchDates();
            }
        } catch (err) {
            toast.error('Failed to add date');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this event?')) return;
        try {
            await fetch(`/api/admin/dates/${id}`, { method: 'DELETE' });
            toast.success('Event deleted');
            fetchDates();
        } catch (err) {
            toast.error('Deletion failed');
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'Holiday': return <Star className="text-primary" />;
            case 'Special': return <Info className="text-blue-400" />;
            case 'Alert': return <AlertTriangle className="text-rose-400" />;
            default: return <Calendar className="text-primary" />;
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-3">
                <Calendar size={24} className="text-primary" />
                <h2 className="text-xl font-bold">Important Dates & Highlights</h2>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <GlassCard glow="gold">
                        <h3 className="font-bold mb-4">Add Highlight</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs text-muted-foreground uppercase font-bold">Event Title</label>
                                <input
                                    value={formData.title}
                                    onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                                    placeholder="Laylat al-Qadr"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm" required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs text-muted-foreground uppercase font-bold">Date</label>
                                <input
                                    type="date"
                                    value={formData.date}
                                    onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm" required
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs text-muted-foreground uppercase font-bold">Description</label>
                                <input
                                    value={formData.description}
                                    onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                                    placeholder="The Night of Power..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs text-muted-foreground uppercase font-bold">Type</label>
                                <select
                                    value={formData.type}
                                    onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm appearance-none"
                                >
                                    <option value="Holiday" className="bg-[#1a1a2e]">Holiday / EID</option>
                                    <option value="Special" className="bg-[#1a1a2e]">Special Event</option>
                                    <option value="Alert" className="bg-[#1a1a2e]">Alert / Warning</option>
                                </select>
                            </div>
                            <button
                                disabled={loading}
                                className="w-full bg-primary text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 shadow-lg shadow-primary/20 mt-2"
                            >
                                {loading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                                Add Event
                            </button>
                        </form>
                    </GlassCard>
                </div>

                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-bold uppercase text-muted-foreground tracking-wider">Scheduled Highlights</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {dates.map(item => (
                            <GlassCard key={item.id} className="group relative">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-white/5 rounded-2xl">
                                        {getIcon(item.type)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold">{item.title}</h4>
                                        <p className="text-xs text-primary font-medium">{new Date(item.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                                        <p className="text-[10px] text-muted-foreground mt-1">{item.description}</p>
                                    </div>
                                </div>
                                <button
                                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-rose-400 p-2 hover:bg-white/5 rounded-lg"
                                    onClick={() => handleDelete(item.id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </GlassCard>
                        ))}
                        {dates.length === 0 && (
                            <div className="col-span-full py-20 text-center text-muted-foreground glass rounded-3xl border border-dashed border-white/10">
                                No important dates scheduled.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
