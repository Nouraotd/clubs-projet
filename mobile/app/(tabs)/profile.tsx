import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { supabase } from '../../src/lib/supabase';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { Club } from '../../src/types/database';

export default function ProfileScreen() {
  const { colors, themeMode, setThemeMode } = useTheme();
  const { user, profile, signOut } = useAuth();
  const [managedClubs, setManagedClubs] = useState<Club[]>([]);

  useEffect(() => {
    if (user) {
      fetchManagedClubs();
    }
  }, [user]);

  const fetchManagedClubs = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('clubs')
      .select('*')
      .eq('manager_id', user.id);
    
    setManagedClubs(data || []);
  };

  const handleLogout = () => {
    Alert.alert('Deconnexion', 'Etes-vous sur de vouloir vous deconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se deconnecter',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const cycleTheme = () => {
    const modes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = modes.indexOf(themeMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setThemeMode(modes[nextIndex]);
  };

  const getThemeIcon = (): keyof typeof Ionicons.glyphMap => {
    switch (themeMode) {
      case 'light':
        return 'sunny';
      case 'dark':
        return 'moon';
      default:
        return 'phone-portrait';
    }
  };

  const getThemeLabel = () => {
    switch (themeMode) {
      case 'light':
        return 'Clair';
      case 'dark':
        return 'Sombre';
      default:
        return 'Systeme';
    }
  };

  const getRoleLabel = () => {
    switch (profile?.role) {
      case 'admin':
        return 'Administrateur';
      case 'manager':
        return 'Gestionnaire';
      default:
        return 'Etudiant';
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['left', 'right']}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {profile?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={[styles.name, { color: colors.foreground }]}>
            {profile?.full_name || 'Utilisateur'}
          </Text>
          <Text style={[styles.email, { color: colors.mutedForeground }]}>
            {user?.email}
          </Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: profile?.role === 'admin' ? '#3b82f6' : colors.secondary,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: profile?.role === 'admin' ? '#fff' : colors.foreground },
              ]}
            >
              {getRoleLabel()}
            </Text>
          </View>
        </View>

        {managedClubs.length > 0 && (
          <Card variant="outlined" style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Clubs geres
            </Text>
            {managedClubs.map((club) => (
              <View key={club.id} style={styles.managedClub}>
                <Ionicons name="shield-checkmark" size={18} color={colors.primary} />
                <Text style={[styles.managedClubText, { color: colors.foreground }]}>
                  {club.name}
                </Text>
              </View>
            ))}
          </Card>
        )}

        <Card variant="outlined" style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Preferences
          </Text>
          <View style={styles.preference}>
            <View style={styles.preferenceLeft}>
              <Ionicons name={getThemeIcon()} size={22} color={colors.foreground} />
              <Text style={[styles.preferenceLabel, { color: colors.foreground }]}>
                Theme
              </Text>
            </View>
            <Button
              title={getThemeLabel()}
              variant="secondary"
              size="sm"
              onPress={cycleTheme}
            />
          </View>
        </Card>

        <View style={styles.actions}>
          <Button
            title="Se deconnecter"
            variant="outline"
            onPress={handleLogout}
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
  },
  name: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  managedClub: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  managedClubText: {
    fontSize: 14,
  },
  preference: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  preferenceLabel: {
    fontSize: 16,
  },
  actions: {
    marginTop: 24,
  },
});
