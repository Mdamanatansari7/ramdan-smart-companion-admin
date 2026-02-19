import { useState, useEffect } from 'react';
import { auth } from './lib/firebase';
import { AdminLogin } from './components/admin-login';
import { AdminView } from './components/admin-view';
import { Toaster } from 'sonner';

function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        return auth.onAuthStateChanged((user) => {
            setUser(user);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <>
            <Toaster position="top-center" richColors />
            {user ? <AdminView /> : <AdminLogin onLoginSuccess={() => { }} />}
        </>
    );
}

export default App;
