import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Text } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { supabase } from '../../src/lib/supabase';
import { Club } from '../../src/types/database';
import { ClubCard } from '../../src/components/ClubCard';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { EmptyState } from '../../src/components/ui/EmptyState';

type ClubWithCount = Club & { member_count: number };

export default function MyClubsScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [clubs, setClubs] = useState<ClubWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchMyClubs = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      // Get user's memberships
      const { data: memberships, error: membershipError } = await supabase
        .from('memberships')
        .select('club_id')
        .eq('user_id', user.id)
        .eq('status', 'approved');

      if (membershipError) throw membershipError;

      if (!memberships || memberships.length === 0) {
        setClubs([]);
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      const clubIds = memberships.map(m => m.club_id);

      // Get club details
      const { data: clubsData, error: clubsError } = await supabase
        .from('clubs')
        .select('*')
        .in('id', clubIds);

      if (clubsError) throw clubsError;

      // Get member counts
      const clubsWithCounts = await Promise.all(
        (clubsData || []).map(async (club) => {
          const { count } = await supabase
            .from('memberships')
            .select('*', { count: 'exact', head: true })
            .eq('club_id', club.id)
            .eq('status', 'approved');
          
          return { ...club, member_count: count || 0 };
        })
      );

      setClubs(clubsWithCounts);
    } catch (error) {
      console.error('Error fetching my clubs:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchMyClubs();
    }, [fetchMyClubs])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchMyClubs();
  };

  const handleClubPress = (clubId: string) => {
    router.push(`/club/${clubId}`);
  };

  const goToAllClubs = () => {
    router.push('/(tabs)');
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['left', 'right']}
    >
      <FlatList
        data={clubs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ClubCard club={item} onPress={() => handleClubPress(item.id)} />
        )}
        contentContainerStyle={[
          styles.listContent,
          clubs.length === 0 && styles.emptyList,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="Aucun club rejoint"
            description="Rejoignez des clubs pour les voir ici"
            actionLabel="Parcourir les clubs"
            onAction={goToAllClubs}
          />
        }
        ListHeaderComponent={
          clubs.length > 0 ? (
            <Text style={[styles.header, { color: colors.mutedForeground }]}>
              Vous avez rejoint {clubs.length} club{clubs.length !== 1 ? 's' : ''}
            </Text>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  emptyList: {
    flex: 1,
  },
  header: {
    fontSize: 14,
    marginBottom: 16,
  },
});
