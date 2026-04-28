import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Text } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { supabase } from '../../src/lib/supabase';
import { Club } from '../../src/types/database';
import { ClubCard } from '../../src/components/ClubCard';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { EmptyState } from '../../src/components/ui/EmptyState';

type ClubWithCount = Club & { member_count: number };

export default function HomeScreen() {
  const { colors } = useTheme();
  const [clubs, setClubs] = useState<ClubWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchClubs = useCallback(async () => {
    try {
      // Fetch clubs
      const { data: clubsData, error } = await supabase
        .from('clubs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch member counts for each club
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
      console.error('Error fetching clubs:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchClubs();
    }, [fetchClubs])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchClubs();
  };

  const handleClubPress = (clubId: string) => {
    router.push(`/club/${clubId}`);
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
            icon="people-outline"
            title="Aucun club"
            description="Revenez plus tard pour decouvrir les clubs disponibles"
          />
        }
        ListHeaderComponent={
          clubs.length > 0 ? (
            <Text style={[styles.header, { color: colors.mutedForeground }]}>
              {clubs.length} club{clubs.length !== 1 ? 's' : ''} disponible{clubs.length !== 1 ? 's' : ''}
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
