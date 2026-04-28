import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Club } from '../types/database';
import { Card } from './ui/Card';

interface ClubCardProps {
  club: Club & { member_count?: number; manager_name?: string };
  onPress: () => void;
}

export function ClubCard({ club, onPress }: ClubCardProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card variant="outlined" style={styles.card}>
        <View style={styles.header}>
          {club.image_url ? (
            <Image 
              source={{ uri: club.image_url }} 
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.iconContainer, { backgroundColor: colors.secondary }]}>
              <Ionicons name="people" size={24} color={colors.primary} />
            </View>
          )}
          <View style={styles.headerText}>
            <Text style={[styles.name, { color: colors.foreground }]}>{club.name}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.categoryText, { color: colors.primary }]}>
                {club.category}
              </Text>
            </View>
          </View>
        </View>

        {club.description && (
          <Text
            style={[styles.description, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {club.description}
          </Text>
        )}

        <View style={styles.footer}>
          <View style={styles.memberCount}>
            <Ionicons name="person-outline" size={16} color={colors.mutedForeground} />
            <Text style={[styles.memberText, { color: colors.mutedForeground }]}>
              {club.member_count || 0} membres
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.mutedForeground} />
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginRight: 12,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  memberCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  memberText: {
    fontSize: 14,
  },
});
