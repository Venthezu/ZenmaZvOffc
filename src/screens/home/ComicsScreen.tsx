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
import { Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { zeroneWatchService } from '../../services/zeronewatch';
import { Comic } from '../../models';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { theme } from '../../core/theme';

export function ComicsScreen() {
  const insets = useSafeAreaInsets();
  const [comics, setComics] = useState<Comic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');

  const types = [
    { key: 'all', label: 'All' },
    { key: 'comic', label: 'Comic' },
    { key: 'manga', label: 'Manga' },
    { key: 'manhwa', label: 'Manhwa' },
    { key: 'manhua', label: 'Manhua' },
  ];

  useEffect(() => {
    loadComics();
  }, [selectedType]);

  const loadComics = async () => {
    try {
      const data = await zeroneWatchService.getComics(1, selectedType === 'all' ? undefined : selectedType);
      setComics(data);
    } catch (error) {
      console.error('Error loading comics:', error);
    } finally {
      setLoading(false);
    }
  };



  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    try {
      const results = await zeroneWatchService.search(searchQuery, 'comic') as Comic[];
      setComics(results);
    } catch (error) {
      console.error('Error searching comics:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderComicItem = ({ item }: { item: Comic }) => (
    <TouchableOpacity style={styles.comicItem}>
      <Card style={styles.comicCard}>
        <Image
          source={{ uri: item.cover_url || 'https://via.placeholder.com/150x200' }}
          style={styles.comicCover}
          resizeMode="cover"
        />
        <View style={styles.comicInfo}>
          <Text style={styles.comicTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.comicType}>{item.type.toUpperCase()}</Text>
          {item.description && (
            <Text style={styles.comicDescription} numberOfLines={3}>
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

  if (loading && comics.length === 0) {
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
            placeholder="Search comics..."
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
        data={comics}
        renderItem={renderComicItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.comicsList}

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
  comicsList: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  comicItem: {
    flex: 1,
    margin: theme.spacing.xs,
  },
  comicCard: {
    padding: 0,
    overflow: 'hidden',
  },
  comicCover: {
    width: '100%',
    height: 200,
  },
  comicInfo: {
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  comicTitle: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
  },
  comicType: {
    ...theme.typography.small,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  comicDescription: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
});