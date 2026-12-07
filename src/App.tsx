import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { AuthModal } from './components/AuthModal';
import { BalanceSection } from './components/BalanceSection';
import { BookingSection } from './components/BookingSection';
import { ExchangeSection } from './components/ExchangeSection';
import { Footer } from './components/Footer';
import { HeaderBar } from './components/HeaderBar';
import { MyProgressSection } from './components/MyProgressSection';
import { ProfileModal } from './components/ProfileModal';
import { ProfileSection } from './components/ProfileSection';
import { StoreSection } from './components/StoreSection';
import { TournamentsSection } from './components/TournamentsSection';
import {
  fetchMyCashouts,
  fetchMyNotifications,
  fetchMyOrders,
  fetchMyProfile,
  fetchMyTransactions,
  fetchStoreItems,
  type AppNotification,
  type BalanceTransaction,
  type CashoutRequest,
  type MyProfile,
  type StoreItem,
  type StoreOrder,
} from './lib/playerApi';
import { fetchSiteData } from './lib/siteData';
import { ROUTES, parseRoute, type RouteId } from './lib/routes';
import { supabase } from './lib/supabase';
import { useTheme } from './lib/theme';
import type { GameFilter, TournamentItem, TournamentMatch } from './types';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [tournaments, setTournaments] = useState<TournamentItem[]>([]);
  const [matches, setMatches] = useState<TournamentMatch[]>([]);
  const [spotsKnown, setSpotsKnown] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [transactions, setTransactions] = useState<BalanceTransaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [storeItems, setStoreItems] = useState<StoreItem[]>([]);
  const [storeLoading, setStoreLoading] = useState(true);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [cashouts, setCashouts] = useState<CashoutRequest[]>([]);
  const [myTournaments, setMyTournaments] = useState<TournamentItem[]>([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<GameFilter>('all');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  // الصفحة النشطة من الهاش (#/tournaments …) — صفحة واحدة بس بتتعرض في كل مرة
  const [route, setRoute] = useState<RouteId>(() => parseRoute(window.location.hash));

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

  const loadStore = useCallback(async () => {
    setStoreLoading(true);
    try {
      setStoreItems(await fetchStoreItems());
    } finally {
      setStoreLoading(false);
    }
  }, []);

  const loadNotifications = useCallback(async (nextUser: SupabaseUser | null) => {
    if (!nextUser) {
      setNotifications([]);
      return;
    }
    setNotificationsLoading(true);
    try {
      setNotifications(await fetchMyNotifications(30));
    } finally {
      setNotificationsLoading(false);
    }
  }, []);

  const loadAccount = useCallback(async (nextUser: SupabaseUser | null) => {
    if (!nextUser) {
      setProfile(null);
      setTransactions([]);
      setOrders([]);
      setCashouts([]);
      setMyTournaments([]);
      return;
    }
    setProfileLoading(true);
    try {
      const [nextProfile, nextTransactions, nextOrders, nextCashouts] = await Promise.all([
        fetchMyProfile(nextUser.id),
        fetchMyTransactions(),
        fetchMyOrders(),
        fetchMyCashouts(),
      ]);
      setProfile(nextProfile);
      setTransactions(nextTransactions);
      setOrders(nextOrders);
      setCashouts(nextCashouts);
    } catch {
      setProfile(null);
      setTransactions([]);
      setOrders([]);
      setCashouts([]);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  // بطولاتي: التسجيلات بتتسجل باسم اللاعب داخل اللعبة (captain_name)
  // وهو عمود عام آمن — بنطابقه مع اسم اللعبة أو الاسم الكامل.
  const loadMyTournaments = useCallback(
    async (nextProfile: MyProfile | null, allTournaments: TournamentItem[]) => {
      if (!nextProfile) {
        setMyTournaments([]);
        return;
      }
      const names = [nextProfile.gameHandle, nextProfile.fullName].filter(
        (n): n is string => Boolean(n && n.trim()),
      );
      if (names.length === 0) {
        setMyTournaments([]);
        return;
      }
      try {
        const { data, error } = await supabase
          .from('registrations')
          .select('tournament_id')
          .in('captain_name', names)
          .neq('payment_status', 'cancelled');
        if (error || !data) {
          setMyTournaments([]);
          return;
        }
        const ids = new Set((data as { tournament_id: string }[]).map((r) => String(r.tournament_id)));
        setMyTournaments(allTournaments.filter((t) => ids.has(t.id)));
      } catch {
        setMyTournaments([]);
      }
    },
    [],
  );

  useEffect(() => {
    void loadSite(true);
    void loadStore();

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
  }, [loadSite, loadStore]);

  useEffect(() => {
    void loadMyTournaments(profile, tournaments);
  }, [loadMyTournaments, profile, tournaments]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`score-notifications-${user.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => {
          void loadNotifications(user);
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user, loadNotifications]);

  useEffect(() => {
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      void loadAccount(sessionUser);
      void loadNotifications(sessionUser);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      void loadAccount(sessionUser);
      void loadNotifications(sessionUser);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAccount, loadNotifications]);

  // الرجوع والتقدّم في المتصفح + الروابط العميقة (#/store …) بيغيّروا الصفحة
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // كل صفحة بتبدأ من فوق — مفيش سكرول من الصفحة اللي قبلها
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  const navigateToRoute = useCallback((routeId: RouteId) => {
    if (parseRoute(window.location.hash) === routeId) {
      window.scrollTo({ top: 0 });
      return;
    }
    window.location.hash = `/${routeId}`;
  }, []);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setTransactions([]);
    setOrders([]);
    setCashouts([]);
    setNotifications([]);
    setMyTournaments([]);
  }, []);

  const handleBookTournament = useCallback(
    (tournament: TournamentItem) => {
      setSelectedTournamentId(tournament.id);
      navigateToRoute('booking');
    },
    [navigateToRoute],
  );

  const handleBooked = useCallback(async () => {
    await Promise.all([loadAccount(user), loadSite(false)]);
  }, [loadAccount, loadSite, user]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <HeaderBar
        user={user}
        profile={profile}
        theme={theme}
        onToggleTheme={toggleTheme}
        notifications={notifications}
        notificationsLoading={notificationsLoading}
        onRefreshNotifications={() => void loadNotifications(user)}
        activeRoute={route}
        onNavigate={navigateToRoute}
        onSignIn={() => setAuthOpen(true)}
        onSignOut={() => void handleSignOut()}
      />

      <main key={route} className="page-enter">
        {route === 'tournaments' && (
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
        )}

        {route === 'booking' && (
          <BookingSection
            tournaments={tournaments}
            selectedTournamentId={selectedTournamentId}
            user={user}
            profile={profile}
            onSelectTournament={setSelectedTournamentId}
            onSignIn={() => setAuthOpen(true)}
            onCompleteProfile={() => setProfileOpen(true)}
            onBooked={() => void handleBooked()}
          />
        )}

        {route === 'balance' &&
          (user ? (
            <BalanceSection
              profile={profile}
              transactions={transactions}
              cashouts={cashouts}
              loadingTransactions={profileLoading}
              onCashoutRequested={() => void loadAccount(user)}
            />
          ) : (
            <section id="balance" className="scroll-mt-[104px] py-10 sm:py-14">
              <div className="mx-auto max-w-5xl px-4 sm:px-6">
                <p className="eyebrow text-xs font-extrabold tracking-wide text-gold-dark">رصيدي</p>
                <h2 className="font-display mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
                  رصيدك بالعملات
                </h2>
                <div className="card card-in mt-6 flex flex-col items-start gap-3 p-5 sm:p-6">
                  <p className="text-sm font-bold text-ink">
                    سجّل دخول عشان تشوف رصيدك، تشحن، أو تسحب فلوس.
                  </p>
                  <button type="button" onClick={() => setAuthOpen(true)} className="btn-gold px-5 text-sm">
                    سجّل دخول
                  </button>
                </div>
              </div>
            </section>
          ))}

        {route === 'store' && (
          <StoreSection
            items={storeItems}
            loading={storeLoading}
            loggedIn={Boolean(user)}
            gameHandle={profile?.gameHandle ?? null}
            onSignIn={() => setAuthOpen(true)}
            onBought={() => void loadAccount(user)}
          />
        )}

        {route === 'exchange' && (
          <ExchangeSection
            user={user}
            profile={profile}
            loggedIn={Boolean(user)}
            onSignIn={() => setAuthOpen(true)}
            onExchangeRequested={() => void loadAccount(user)}
          />
        )}

        {route === 'profile' && (
          <ProfileSection
            user={user}
            profile={profile}
            transactions={transactions}
            orders={orders}
            cashouts={cashouts}
            tournaments={myTournaments}
            loading={profileLoading}
            onEditProfile={() => setProfileOpen(true)}
            onNavigate={navigateToRoute}
          />
        )}

        {route === 'progress' && (
          <MyProgressSection
            user={user}
            profile={profile}
            matches={matches}
            loading={loading}
            onSignIn={() => setAuthOpen(true)}
          />
        )}
      </main>

      <Footer />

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
