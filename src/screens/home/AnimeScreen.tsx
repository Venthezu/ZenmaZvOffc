import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
} from 'react-native';
import { Search, Play } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { zeroneWatchService } from '../../services/zeronewatch';
import { Anime } from '../../models';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { theme } from '../../core/theme';

export function AnimeScreen() {
  const insets = useSafeAreaInsets();
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const types = [
    { key: 'all', label: 'All' },
    { key: 'anime', label: 'Anime' },
    { key: 'donghua', label: 'Donghua' },
    { key: 'drama', label: 'Drama' },
  ];

  useEffect(() => {
    loadAnime();
  }, [selectedType]);

  const loadAnime = async () => {
    try {
      const data = await zeroneWatchService.getAnime(1, selectedType === 'all' ? undefined : selectedType);
      setAnime(data);
    } catch (error) {
      console.error('Error loading anime:', error);
    } finally {
      setLoading(false);
    }
  };



  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    try {
      const results = await zeroneWatchService.search(searchQuery, 'anime') as Anime[];
      setAnime(results);
    } catch (error) {
      console.error('Error searching anime:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderAnimeItem = ({ item }: { item: Anime }) => (
    <TouchableOpacity style={styles.animeItem}>
      <Card style={styles.animeCard}>
        <View style={styles.coverContainer}>
          <Image
            source={{ uri: item.cover_url || 'https://via.placeholder.com/300x400' }}
            style={styles.animeCover}
            resizeMode="cover"
          />
          <View style={styles.playOverlay}>
            <Play size={24} color={theme.colors.text} fill={theme.colors.text} />
          </View>
        </View>
        <View style={styles.animeInfo}>
          <Text style={styles.animeTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.animeType}>{item.type.toUpperCase()}</Text>
          {item.episodes && (
            <Text style={styles.episodeCount}>
              {item.episodes.length} Episodes
            </Text>
          )}
          {item.description && (
            <Text style={styles.animeDescription} numberOfLines={3}>
              {item.description}
            </Text>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  const renderTypeFilter = ({ item }: { item: typeof types[0] }) => (
    <TouchableOpacity
      style={[
        styles.typeButton,
        selectedType === item.key && styles.typeButtonActive,
      ]}
      onPress={() => setSelectedType(item.key)}
    >
      <Text
        style={[
          styles.typeButtonText,
          selectedType === item.key && styles.typeButtonTextActive,
        ]}
      >
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  if (loading && anime.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search anime, drama..."
            placeholderTextColor={theme.colors.textMuted}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Search size={20} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={types}
          renderItem={renderTypeFilter}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.typeFilters}
          contentContainerStyle={styles.typeFiltersContent}
        />
      </View>

      <FlatList
        data={anime}
        renderItem={renderAnimeItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.animeList}

      />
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
    gap: theme.spacing.md,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    color: theme.colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeFilters: {
    flexGrow: 0,
  },
  typeFiltersContent: {
    gap: theme.spacing.sm,
  },
  typeButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  typeButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  typeButtonText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  typeButtonTextActive: {
    color: theme.colors.text,
  },
  animeList: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  animeItem: {
    flex: 1,
    margin: theme.spacing.xs,
  },
  animeCard: {
    padding: 0,
    overflow: 'hidden',
  },
  coverContainer: {
    position: 'relative',
  },
  animeCover: {
    width: '100%',
    height: 200,
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  animeInfo: {
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  animeTitle: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
  },
  animeType: {
    ...theme.typography.small,
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  episodeCount: {
    ...theme.typography.small,
    color: theme.colors.textMuted,
  },
  animeDescription: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
});