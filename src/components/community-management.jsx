import { useState, useEffect } from 'react';
import { GlassCard } from './glass-card';
import { CheckCircle, XCircle, Clock, MessageSquare, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';

export function CommunityManagement() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPosts = async () => {
        try {
            const res = await fetch('/api/admin/community');
            const json = await res.json();
            setPosts(json.data || []);
        } catch (err) {
            toast.error('Failed to load posts');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    const handleStatusUpdate = async (id, status) => {
        try {
            const res = await fetch(`/api/admin/community/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                toast.success(`Post ${status}`);
                fetchPosts();
            }
        } catch (err) {
            toast.error('Update failed');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this post?')) return;
        try {
            await fetch(`/api/admin/community/${id}`, { method: 'DELETE' });
            toast.success('Post deleted');
            fetchPosts();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    if (loading) return <div className="h-40 flex items-center justify-center"><Clock className="animate-spin text-primary" /></div>;

    const pendingPosts = posts.filter(p => p.status === 'pending');
    const otherPosts = posts.filter(p => p.status !== 'pending');

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <MessageSquare size={24} className="text-primary" />
                    <h2 className="text-xl font-bold">Community Moderation</h2>
                </div>
                <span className="text-xs font-bold px-3 py-1 bg-white/5 rounded-full border border-white/5">
                    {pendingPosts.length} Pending
                </span>
            </div>

            {pendingPosts.length > 0 && (
                <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase text-primary/70 tracking-wider">Awaiting Approval</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        {pendingPosts.map(post => (
                            <GlassCard key={post.id} glow="gold" className="flex flex-col justify-between">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <div className="size-6 rounded-full bg-white/10 flex items-center justify-center">
                                            <User size={12} className="text-muted-foreground" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold">{post.authorName || 'User'}</p>
                                            <p className="text-[10px] text-muted-foreground">{new Date(post.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm leading-relaxed">{post.content}</p>
                                    {post.image && <img src={post.image} className="w-full h-32 object-cover rounded-xl mt-2" alt="Post" />}
                                </div>

                                <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                                    <button
                                        className="flex-1 gap-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center"
                                        onClick={() => handleStatusUpdate(post.id, 'approved')}
                                    >
                                        <CheckCircle size={14} /> Approve
                                    </button>
                                    <button
                                        className="flex-1 gap-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center"
                                        onClick={() => handleStatusUpdate(post.id, 'rejected')}
                                    >
                                        <XCircle size={14} /> Reject
                                    </button>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </section>
            )}

            <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase text-muted-foreground tracking-wider">Moderation History</h3>
                <div className="space-y-3">
                    {otherPosts.map(post => (
                        <GlassCard key={post.id} className="group">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4 flex-1">
                                    <div className="hidden sm:flex size-10 rounded-full bg-white/5 items-center justify-center text-muted-foreground">
                                        <MessageSquare size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm line-clamp-1">{post.content}</p>
                                        <p className="text-[10px] text-muted-foreground">
                                            {post.authorName} • {new Date(post.createdAt).toLocaleDateString()} •
                                            <span className={post.status === 'approved' ? 'text-emerald-400' : 'text-rose-400'}> {post.status.toUpperCase()}</span>
                                        </p>
                                    </div>
                                </div>
                                <button
                                    className="p-2 hover:bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-rose-400"
                                    onClick={() => handleDelete(post.id)}
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </GlassCard>
                    ))}
                    {otherPosts.length === 0 && <p className="text-center py-20 text-muted-foreground">No history yet</p>}
                </div>
            </section>
        </div>
    );
}
