import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { AuthModal } from './components/AuthModal';
import { BalanceSection } from './components/BalanceSection';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { HeaderBar } from './components/HeaderBar';
import { MyProgressSection } from './components/MyProgressSection';
import { ProfileModal } from './components/ProfileModal';
import { TournamentsSection } from './components/TournamentsSection';
import { fetchMyProfile, fetchMyTransactions, type BalanceTransaction, type MyProfile } from './lib/playerApi';
import { fetchSiteData } from './lib/siteData';
import { supabase } from './lib/supabase';
import type { GameFilter, TournamentItem, TournamentMatch } from './types';

export default function App() {
  const [tournaments, setTournaments] = useState<TournamentItem[]>([]);
  const [matches, setMatches] = useState<TournamentMatch[]>([]);
  const [spotsKnown, setSpotsKnown] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [transactions, setTransactions] = useState<BalanceTransaction[]>([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<GameFilter>('all');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);

  const loadSite = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchSiteData();
      setTournaments(data.tournaments);
      setMatches(data.matches);
      setSpotsKnown(data.spotsKnown);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'حصلت مشكلة في تحميل البيانات، حاول تاني.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAccount = useCallback(async (nextUser: SupabaseUser | null) => {
    if (!nextUser) {
      setProfile(null);
      setTransactions([]);
      return;
    }
    setProfileLoading(true);
    try {
      const [nextProfile, nextTransactions] = await Promise.all([
        fetchMyProfile(nextUser.id),
        fetchMyTransactions(),
      ]);
      setProfile(nextProfile);
      setTransactions(nextTransactions);
    } catch {
      setProfile(null);
      setTransactions([]);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSite(true);

    const channel = supabase
      .channel('score-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tournaments' }, () => {
        void loadSite(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, () => {
        void loadSite(false);
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadSite]);

  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      void loadAccount(sessionUser);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      void loadAccount(sessionUser);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAccount]);

  const navigateToSection = useCallback((sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setTransactions([]);
  }, []);

  const handleBookTournament = useCallback(
    (tournament: TournamentItem) => {
      setSelectedTournamentId(tournament.id);
      navigateToSection('booking');
    },
    [navigateToSection],
  );

  const handleBooked = useCallback(async () => {
    await Promise.all([loadAccount(user), loadSite(false)]);
  }, [loadAccount, loadSite, user]);

  const sections = useMemo(
    () => [
      { id: 'tournaments', label: 'البطولات' },
      { id: 'booking', label: 'الحجز' },
      { id: 'balance', label: 'رصيدي' },
      { id: 'progress', label: 'تقدمك' },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F172A]">
      <HeaderBar
        user={user}
        profile={profile}
        onNavigate={navigateToSection}
        onSignIn={() => setAuthOpen(true)}
        onSignOut={() => void handleSignOut()}
      />

      <main>
        <TournamentsSection
          tournaments={tournaments}
          activeFilter={activeFilter}
          loading={loading}
          spotsKnown={spotsKnown}
          error={loadError}
          onChangeFilter={setActiveFilter}
          onBookTournament={handleBookTournament}
          onRetry={() => void loadSite(true)}
        />

        <BookingSection
          tournaments={tournaments}
          selectedTournamentId={selectedTournamentId}
          user={user}
          profile={profile}
          onSelectTournament={setSelectedTournamentId}
          onSignIn={() => setAuthOpen(true)}
          onCompleteProfile={() => setProfileOpen(true)}
          onBooked={() => void handleBooked()}
          onRefreshAccount={() => loadAccount(user)}
        />

        <BalanceSection
          user={user}
          profile={profile}
          transactions={transactions}
          loading={profileLoading}
          onSignIn={() => setAuthOpen(true)}
        />

        <MyProgressSection
          user={user}
          profile={profile}
          matches={matches}
          loading={loading}
          onSignIn={() => setAuthOpen(true)}
        />
      </main>

      <Footer sections={sections} onNavigate={navigateToSection} />

      {createPortal(<AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />, document.body)}
      <ProfileModal
        open={profileOpen}
        user={user}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSaved={() => void loadAccount(user)}
      />
    </div>
  );
}
