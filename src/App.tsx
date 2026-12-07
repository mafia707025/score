import { useCallback, useEffect, useMemo, useState } from 'react';
import { BracketSection } from './components/BracketSection';
import { Footer } from './components/Footer';
import { HallOfFameSection } from './components/HallOfFameSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PlayersListSection } from './components/PlayersListSection';
import { ProfileGate } from './components/ProfileGate';
import { RegistrationSection } from './components/RegistrationSection';
import { TodaysMatchesSection } from './components/TodaysMatchesSection';
import { UpcomingTournamentsSection } from './components/UpcomingTournamentsSection';
import {
  fetchChampionshipData,
  registerIndividualPlayerInSupabase,
} from './lib/scoreRepository';
import { supabase } from './lib/supabase';
import { applyTheme, getInitialTheme, type Theme } from './lib/theme';
import type {
  ChampionshipData,
  GameCategory,
  GameFilter,
  PlayerRegistrationInput,
  RegistrationConfirmation,
  TournamentItem,
} from './types';

const EMPTY_DATA: ChampionshipData = {
  tournaments: [],
  primaryTournament: null,
  players: [],
  matches: [],
  matchesTableAvailable: true,
  champions: [],
};

export default function App() {
  const [data, setData] = useState<ChampionshipData>(EMPTY_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<GameFilter>('all');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const loadChampionship = useCallback(async (showSpinner = false) => {
    if (showSpinner) {
      setLoading(true);
    }
    setLoadError(null);
    try {
      const liveData = await fetchChampionshipData();
      setData(liveData);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'حصلت مشكلة في تحميل البيانات، حاول تاني.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChampionship(true);

    // Live sync with Supabase updates across tournaments, registrations, and hall_of_fame
    const channel = supabase
      .channel('score-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tournaments' }, () => {
        void loadChampionship(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'registrations' }, () => {
        void loadChampionship(false);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hall_of_fame' }, () => {
        void loadChampionship(false);
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadChampionship]);

  const navigateToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectGameCard = (category: GameCategory) => {
    setActiveFilter((prev) => (prev === category ? 'all' : category));
    navigateToSection('upcoming-tournaments');
  };

  const handleRegisterForTournament = (tournament: TournamentItem) => {
    setSelectedTournamentId(tournament.id);
    navigateToSection('register');
  };

  const selectedTournament = useMemo(() => {
    if (selectedTournamentId) {
      const found = data.tournaments.find((t) => t.id === selectedTournamentId);
      if (found) return found;
    }
    return data.primaryTournament;
  }, [data.primaryTournament, data.tournaments, selectedTournamentId]);

  const handleRegisterPlayer = async (
    tournament: TournamentItem,
    input: PlayerRegistrationInput,
  ): Promise<RegistrationConfirmation> => {
    const confirmation = await registerIndividualPlayerInSupabase(tournament, input);
    await loadChampionship(false);
    return confirmation;
  };

  return (
    <div className="min-h-screen bg-[#0E141B] text-[#F2F5F9]">
      <Navbar
        tournaments={data.tournaments}
        onNavigateSection={navigateToSection}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main>
        <HeroSection
          tournaments={data.tournaments}
          primaryTournament={selectedTournament}
          activeFilter={activeFilter}
          loading={loading}
          error={loadError}
          onSelectGameCard={handleSelectGameCard}
          onExploreTournaments={() => navigateToSection('upcoming-tournaments')}
          onRetry={() => void loadChampionship(true)}
        />

        <UpcomingTournamentsSection
          tournaments={data.tournaments}
          activeFilter={activeFilter}
          loading={loading}
          onChangeFilter={setActiveFilter}
          onRegisterForTournament={handleRegisterForTournament}
        />

        <RegistrationSection
          tournaments={data.tournaments}
          selectedTournament={selectedTournament}
          loading={loading}
          onSelectTournament={setSelectedTournamentId}
          onRegisterPlayer={handleRegisterPlayer}
        />

        <TodaysMatchesSection matches={data.matches} loading={loading} />

        <BracketSection matches={data.matches} loading={loading} />

        <PlayersListSection players={data.players} loading={loading} />

        <HallOfFameSection champions={data.champions} loading={loading} />
      </main>

      <Footer onNavigateSection={navigateToSection} />

      <ProfileGate />
    </div>
  );
}
