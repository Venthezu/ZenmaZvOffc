import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Calendar, Clock } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../core/supabaseClient';
import { Blog } from '../../models';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { theme } from '../../core/theme';

export function BlogScreen() {
  const insets = useSafeAreaInsets();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBlogs(data || []);
    } catch (error) {
      console.error('Error loading blogs:', error);
    } finally {
      setLoading(false);
    }
  };



  const renderBlogItem = ({ item }: { item: Blog }) => (
    <TouchableOpacity>
      <Card style={styles.blogCard}>
        <Text style={styles.blogTitle} numberOfLines={2}>
          {item.title}
        </Text>
        
        <Text style={styles.blogPreview} numberOfLines={3}>
          {item.content.replace(/[#*`]/g, '').substring(0, 150)}...
        </Text>

        <View style={styles.blogMeta}>
          <View style={styles.metaItem}>
            <Calendar size={16} color={theme.colors.textMuted} />
            <Text style={styles.metaText}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Clock size={16} color={theme.colors.textMuted} />
            <Text style={styles.metaText}>
              {Math.ceil(item.content.length / 1000)} min read
            </Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  if (loading && blogs.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Blog</Text>
        <Text style={styles.subtitle}>Latest articles and updates</Text>
      </View>

      {blogs.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Articles Yet</Text>
          <Text style={styles.emptyText}>
            Check back later for the latest articles and updates.
          </Text>
        </View>
      ) : (
        <FlatList
          data={blogs}
          renderItem={renderBlogItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.blogsList}

        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  blogsList: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  blogCard: {
    gap: theme.spacing.md,
  },
  blogTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
  },
  blogPreview: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
  blogMeta: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  metaText: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
  },
});