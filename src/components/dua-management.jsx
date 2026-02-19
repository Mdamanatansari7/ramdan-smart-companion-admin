import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { GlassCard } from './glass-card';
import { BookOpen, Plus, Trash2, Edit2, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

export function DuaManagement() {
    const [duas, setDuas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        arabic: '',
        transliteration: '',
        translation: '',
        category: 'Ramadan'
    });

    const fetchDuas = async () => {
        setLoading(true);
        try {
            const q = query(collection(db, 'duas'), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setDuas(list);
        } catch (err) {
            toast.error('Failed to fetch Duas');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDuas();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingId) {
                await updateDoc(doc(db, 'duas', editingId), {
                    ...formData,
                    updatedAt: serverTimestamp()
                });
                toast.success('Dua updated');
            } else {
                await addDoc(collection(db, 'duas'), {
                    ...formData,
                    createdAt: serverTimestamp()
                });
                toast.success('Dua added');
            }
            setFormData({ title: '', arabic: '', transliteration: '', translation: '', category: 'Ramadan' });
            setEditingId(null);
            fetchDuas();
        } catch (err) {
            toast.error('Operation failed');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (dua) => {
        setEditingId(dua.id);
        setFormData({
            title: dua.title,
            arabic: dua.arabic,
            transliteration: dua.transliteration,
            translation: dua.translation,
            category: dua.category
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        try {
            await deleteDoc(doc(db, 'duas', id));
            toast.success('Dua deleted');
            fetchDuas();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    return (
        <div className="space-y-6">
            <GlassCard glow="gold">
                <div className="flex items-center gap-2 mb-6">
                    <BookOpen className="text-primary" />
                    <h2 className="text-xl font-bold">{editingId ? 'Edit Dua' : 'Add New Dua'}</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs text-muted-foreground uppercase font-bold">Title</label>
                            <input
                                value={formData.title}
                                onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                                placeholder="Sehri Dua"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs text-muted-foreground uppercase font-bold">Category</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm appearance-none"
                                required
                            >
                                <option value="Ramadan" className="bg-[#1a1a2e]">Ramadan</option>
                                <option value="Daily" className="bg-[#1a1a2e]">Daily</option>
                                <option value="Special" className="bg-[#1a1a2e]">Special</option>
                                <option value="After Prayer" className="bg-[#1a1a2e]">After Prayer</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground uppercase font-bold">Arabic Text</label>
                        <textarea
                            value={formData.arabic}
                            onChange={e => setFormData(p => ({ ...p, arabic: e.target.value }))}
                            placeholder="..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm font-amiri text-2xl h-24 text-right resize-none"
                            dir="rtl"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground uppercase font-bold">Transliteration</label>
                        <textarea
                            value={formData.transliteration}
                            onChange={e => setFormData(p => ({ ...p, transliteration: e.target.value }))}
                            placeholder="..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm h-20 resize-none"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs text-muted-foreground uppercase font-bold">Translation</label>
                        <textarea
                            value={formData.translation}
                            onChange={e => setFormData(p => ({ ...p, translation: e.target.value }))}
                            placeholder="..."
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-primary/50 text-sm h-20 resize-none"
                            required
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-primary text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 shadow-lg shadow-primary/20"
                        >
                            {loading ? <Loader2 className="animate-spin" size={18} /> : (editingId ? <Save size={18} /> : <Plus size={18} />)}
                            {editingId ? 'Update Dua' : 'Add Dua'}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null);
                                    setFormData({ title: '', arabic: '', transliteration: '', translation: '', category: 'Ramadan' });
                                }}
                                className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground transition-colors border border-white/10"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </GlassCard>

            <div className="grid gap-4">
                <h3 className="font-bold text-lg px-2">Manage Duas</h3>
                {duas.map(dua => (
                    <GlassCard key={dua.id} className="group">
                        <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] uppercase font-bold bg-primary/20 text-primary px-2 py-0.5 rounded-full">
                                        {dua.category}
                                    </span>
                                    <h4 className="font-bold">{dua.title}</h4>
                                </div>
                                <p className="font-amiri text-2xl text-right text-primary leading-loose" dir="rtl">{dua.arabic}</p>
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                                <button
                                    onClick={() => handleEdit(dua)}
                                    className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(dua.id)}
                                    className="p-2 rounded-lg text-rose-400 hover:bg-rose-400/10 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
}
