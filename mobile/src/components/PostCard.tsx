import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Post, Profile } from '../types/database';
import { Card } from './ui/Card';

interface PostCardProps {
  post: Post & { author?: Profile | null };
}

export function PostCard({ post }: PostCardProps) {
  const { colors } = useTheme();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <Card variant="outlined" style={styles.card}>
      <Text style={[styles.title, { color: colors.foreground }]}>{post.title}</Text>
      
      <Text style={[styles.content, { color: colors.foreground }]}>{post.content}</Text>

      <View style={styles.footer}>
        <View style={styles.author}>
          <Ionicons name="person-circle-outline" size={20} color={colors.mutedForeground} />
          <Text style={[styles.authorText, { color: colors.mutedForeground }]}>
            {post.author?.full_name || post.author?.email || 'Anonyme'}
          </Text>
        </View>
        <View style={styles.date}>
          <Ionicons name="time-outline" size={16} color={colors.mutedForeground} />
          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
            {formatDate(post.created_at)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  content: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorText: {
    fontSize: 14,
  },
  date: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
  },
});
