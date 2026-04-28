import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useLocalSearchParams, Stack, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { supabase } from '../../src/lib/supabase';
import { Club, Post, Profile, Membership } from '../../src/types/database';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Card } from '../../src/components/ui/Card';
import { PostCard } from '../../src/components/PostCard';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { EmptyState } from '../../src/components/ui/EmptyState';

type ClubWithDetails = Club & {
  member_count?: number;
  manager?: Profile | null;
};

type PostWithAuthor = Post & {
  author?: Profile | null;
};

export default function ClubDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { user, isManager, refreshProfile } = useAuth();

  const [club, setClub] = useState<ClubWithDetails | null>(null);
  const [posts, setPosts] = useState<PostWithAuthor[]>([]);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [isCreatingPost, setIsCreatingPost] = useState(false);

  const canCreatePost = isManager(id);

  const fetchClubData = useCallback(async () => {
    try {
      // Fetch club with manager info
      const { data: clubData, error: clubError } = await supabase
        .from('clubs')
        .select('*, manager:profiles!clubs_manager_id_fkey(*)')
        .eq('id', id)
        .single();

      if (clubError) throw clubError;

      // Fetch member count
      const { count } = await supabase
        .from('memberships')
        .select('*', { count: 'exact', head: true })
        .eq('club_id', id)
        .eq('status', 'approved');

      setClub({ ...clubData, member_count: count || 0 });

      // Fetch posts with authors
      const { data: postsData } = await supabase
        .from('posts')
        .select('*, author:profiles!posts_author_id_fkey(*)')
        .eq('club_id', id)
        .order('created_at', { ascending: false });

      setPosts(postsData || []);

      // Fetch user membership if logged in
      if (user) {
        const { data: membershipData } = await supabase
          .from('memberships')
          .select('*')
          .eq('club_id', id)
          .eq('user_id', user.id)
          .single();

        setMembership(membershipData);
      }
    } catch (error) {
      console.error('Error fetching club data:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [id, user]);

  useFocusEffect(
    useCallback(() => {
      fetchClubData();
    }, [fetchClubData])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchClubData();
  };

  const handleJoinLeave = async () => {
    if (!club || !user) return;

    setIsJoining(true);
    try {
      if (membership) {
        // Leave club
        const { error } = await supabase
          .from('memberships')
          .delete()
          .eq('club_id', id)
          .eq('user_id', user.id);

        if (error) throw error;
        Alert.alert('Succes', 'Vous avez quitte le club');
        setMembership(null);
      } else {
        // Join club
        const { data, error } = await supabase
          .from('memberships')
          .insert({
            club_id: id,
            user_id: user.id,
            status: 'pending',
          })
          .select()
          .single();

        if (error) throw error;
        Alert.alert('Succes', 'Demande d\'adhesion envoyee');
        setMembership(data);
      }
      fetchClubData();
      await refreshProfile();
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Une erreur est survenue');
    } finally {
      setIsJoining(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (!user) return;

    setIsCreatingPost(true);
    try {
      const { error } = await supabase
        .from('posts')
        .insert({
          club_id: id,
          author_id: user.id,
          title: newPostTitle.trim(),
          content: newPostContent.trim(),
        });

      if (error) throw error;

      setShowCreatePost(false);
      setNewPostTitle('');
      setNewPostContent('');
      fetchClubData();
      Alert.alert('Succes', 'Publication creee');
    } catch (error: any) {
      Alert.alert('Erreur', error.message || 'Impossible de creer la publication');
    } finally {
      setIsCreatingPost(false);
    }
  };

  const getMembershipStatus = () => {
    if (!membership) return null;
    switch (membership.status) {
      case 'pending':
        return 'En attente';
      case 'approved':
        return 'Membre';
      case 'rejected':
        return 'Refuse';
      default:
        return null;
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!club) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <EmptyState
          icon="alert-circle-outline"
          title="Club introuvable"
          description="Ce club a peut-etre ete supprime"
        />
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: club.name }} />
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
        edges={['left', 'right', 'bottom']}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
        >
          {club.image_url && (
            <Image
              source={{ uri: club.image_url }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          )}

          <Card variant="outlined" style={styles.clubInfo}>
            <View style={styles.headerRow}>
              <Text style={[styles.clubName, { color: colors.foreground }]}>
                {club.name}
              </Text>
              <View style={[styles.categoryBadge, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.categoryText, { color: colors.primary }]}>
                  {club.category}
                </Text>
              </View>
            </View>

            {club.description && (
              <Text style={[styles.description, { color: colors.mutedForeground }]}>
                {club.description}
              </Text>
            )}

            <View style={styles.stats}>
              <View style={styles.stat}>
                <Ionicons name="people-outline" size={20} color={colors.mutedForeground} />
                <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                  {club.member_count || 0} membres
                </Text>
              </View>
              {club.manager && (
                <View style={styles.stat}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={20}
                    color={colors.mutedForeground}
                  />
                  <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                    {club.manager.full_name || club.manager.email}
                  </Text>
                </View>
              )}
            </View>

            {membership && (
              <View style={[styles.statusBadge, { 
                backgroundColor: membership.status === 'approved' ? '#22c55e' : 
                  membership.status === 'pending' ? '#f59e0b' : '#ef4444' 
              }]}>
                <Text style={styles.statusText}>{getMembershipStatus()}</Text>
              </View>
            )}

            <View style={styles.actions}>
              {user && (
                <Button
                  title={membership ? 'Quitter le club' : 'Rejoindre le club'}
                  variant={membership ? 'outline' : 'primary'}
                  onPress={handleJoinLeave}
                  isLoading={isJoining}
                  fullWidth
                />
              )}
              {canCreatePost && (
                <Button
                  title="Creer une publication"
                  variant="secondary"
                  onPress={() => setShowCreatePost(true)}
                  fullWidth
                  style={styles.createButton}
                />
              )}
            </View>
          </Card>

          <View style={styles.postsSection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Publications
            </Text>

            {posts.length === 0 ? (
              <Card variant="outlined">
                <View style={styles.emptyPosts}>
                  <Ionicons
                    name="document-text-outline"
                    size={40}
                    color={colors.mutedForeground}
                  />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    Aucune publication
                  </Text>
                </View>
              </Card>
            ) : (
              posts.map((post) => <PostCard key={post.id} post={post} />)
            )}
          </View>
        </ScrollView>

        <Modal
          visible={showCreatePost}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowCreatePost(false)}
        >
          <SafeAreaView
            style={[styles.modalContainer, { backgroundColor: colors.background }]}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.modalContent}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                  Nouvelle publication
                </Text>
                <Button
                  title="Annuler"
                  variant="ghost"
                  size="sm"
                  onPress={() => setShowCreatePost(false)}
                />
              </View>

              <View style={styles.modalForm}>
                <Input
                  label="Titre"
                  placeholder="Entrez le titre"
                  value={newPostTitle}
                  onChangeText={setNewPostTitle}
                />
                <Input
                  label="Contenu"
                  placeholder="Ecrivez votre publication..."
                  value={newPostContent}
                  onChangeText={setNewPostContent}
                  multiline
                  numberOfLines={6}
                  style={styles.contentInput}
                />
                <Button
                  title="Publier"
                  onPress={handleCreatePost}
                  isLoading={isCreatingPost}
                  fullWidth
                />
              </View>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  coverImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 16,
  },
  clubInfo: {
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  clubName: {
    fontSize: 24,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    paddingTop: 16,
  },
  createButton: {
    marginTop: 8,
  },
  postsSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  emptyPosts: {
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 14,
  },
  modalContainer: {
    flex: 1,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  modalForm: {
    flex: 1,
  },
  contentInput: {
    height: 150,
    textAlignVertical: 'top',
  },
});
