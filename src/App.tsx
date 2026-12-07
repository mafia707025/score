import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  CalendarDays,
  Compass,
  FolderKanban,
  Lightbulb,
  MessageCircle,
  MessagesSquare,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { HeaderBar } from './components/HeaderBar';
import { HomeSection } from './components/HomeSection';
import { ProfileModal } from './components/ProfileModal';
import { ProfileSection } from './components/ProfileSection';
import { SectionPlaceholder } from './components/SectionPlaceholder';
import {
  fetchMyCashouts,
  fetchMyNotifications,
  fetchMyOrders,
  fetchMyProfile,
  fetchMyTransactions,
  type AppNotification,
  type BalanceTransaction,
  type CashoutRequest,
  type MyProfile,
  type StoreOrder,
} from './lib/playerApi';
import { parseRoute, type RouteId } from './lib/routes';
import { supabase } from './lib/supabase';
import { useTheme } from './lib/theme';

// أقسام v2.0 اللي لسه بتتبني — صفحة مؤقتة صادقة لكل قسم.
// (الصفحات القديمة المتجمدة — بطولات/حجز/رصيد/متجر/تبديل/تقدم —
// ملفاتها موجودة زي ما هي، بس مش متوصل ليها من أي روت.)
const PLACEHOLDER_SECTIONS: Record<
  Exclude<RouteId, 'home' | 'profile'>,
  { icon: LucideIcon; title: string; whatIsComing: string }
> = {
  community: {
    icon: MessagesSquare,
    title: 'المجتمع',
    whatIsComing:
      'هنا هتكون منشورات المجتمع: أسئلة ومناقشات وتحديثات مشاريع وأكواد وموارد — مع تعليقات وردود وتفاعلات.',
  },
  explore: {
    icon: Compass,
    title: 'استكشاف',
    whatIsComing:
      'بحث موحد في المستخدمين والأفكار والمشاريع والمنشورات والتحديات والفعاليات، مع فلاتر حسب المهارة والتقنية والحالة.',
  },
  ideas: {
    icon: Lightbulb,
    title: 'الأفكار',
    whatIsComing:
      'أفكار مشاريع بتصنيفاتها والمهارات المطلوبة وحالتها، مع تقديم كشريك ومتابعة ومناقشة وتصويت من المجتمع.',
  },
  projects: {
    icon: FolderKanban,
    title: 'المشاريع',
    whatIsComing:
      'مشاريع فعلية بفرقها وأدوار أعضائها ومهامها (لوحة Kanban) ودعوات الانضمام وروابط الريبو والعرض الحي.',
  },
  partner: {
    icon: Users,
    title: 'ابحث عن شريك',
    whatIsComing:
      'بحث عن مطورين حسب المهارة والتقنية ومستوى الخبرة ونوع التعاون والوقت المتاح، مع متابعة ورسائل ودعوات لمشاريع.',
  },
  challenges: {
    icon: Trophy,
    title: 'التحديات',
    whatIsComing:
      'تحديات برمجية: حل مشاكل، وبناء مكونات واجهة، وتنفيذ APIs، وإصلاح أخطاء — مع قواعد وطريقة تقديم ومعايير تقييم ونتائج.',
  },
  events: {
    icon: CalendarDays,
    title: 'الفعاليات',
    whatIsComing:
      'هاكاثونات وجلسات برمجة وورش عمل وعروض مشاريع ولقاءات مجتمع — مع تسجيل وانسحاب وتذكيرات ونتائج.',
  },
  messages: {
    icon: MessageCircle,
    title: 'الرسائل',
    whatIsComing:
      'مراسلة مباشرة وجماعية ومحادثات مشاريع، بتحديث فوري وحالة قراءة وردود وحظر وإبلاغ عن الرسائل المخالفة.',
  },
};

export default function App() {
  const { theme, toggleTheme } = useTheme();

  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [transactions, setTransactions] = useState<BalanceTransaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [cashouts, setCashouts] = useState<CashoutRequest[]>([]);

  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  // الصفحة النشطة من الهاش (#/home …) — صفحة واحدة بس بتتعرض في كل مرة
  const [route, setRoute] = useState<RouteId>(() => parseRoute(window.location.hash));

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

  // الرجوع والتقدّم في المتصفح + الروابط العميقة (#/ideas …) بيغيّروا الصفحة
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
  }, []);

  const placeholder = route !== 'home' && route !== 'profile' ? PLACEHOLDER_SECTIONS[route] : null;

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
        {route === 'home' && (
          <HomeSection
            user={user}
            profile={profile}
            onNavigate={navigateToRoute}
            onSignIn={() => setAuthOpen(true)}
          />
        )}

        {placeholder && (
          <SectionPlaceholder
            icon={placeholder.icon}
            title={placeholder.title}
            whatIsComing={placeholder.whatIsComing}
          />
        )}

        {route === 'profile' && (
          <ProfileSection
            user={user}
            profile={profile}
            transactions={transactions}
            orders={orders}
            cashouts={cashouts}
            tournaments={[]}
            loading={profileLoading}
            onEditProfile={() => setProfileOpen(true)}
            onNavigate={navigateToRoute}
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
