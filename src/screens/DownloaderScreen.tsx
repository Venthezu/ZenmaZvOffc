import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Linking,
} from 'react-native';
import { Link as LinkIcon, Play } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { downloaderService } from '../services/downloader';
import { Card } from '../components/Card';
import { GradientButton } from '../components/GradientButton';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { theme } from '../core/theme';

interface DownloadResult {
  title: string;
  thumbnail: string;
  downloadUrl: string;
  duration?: string;
  quality?: string;
}

export function DownloaderScreen() {
  const insets = useSafeAreaInsets();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DownloadResult | null>(null);
  const [supportedPlatforms, setSupportedPlatforms] = useState<string[]>([]);

  React.useEffect(() => {
    loadSupportedPlatforms();
  }, []);

  const loadSupportedPlatforms = async () => {
    try {
      const platforms = await downloaderService.getSupportedPlatforms();
      setSupportedPlatforms(platforms);
    } catch (error) {
      console.error('Error loading platforms:', error);
    }
  };

  const handleDownload = async () => {
    if (!url.trim()) {
      console.log('Error: Please enter a valid URL');
      return;
    }

    if (!downloaderService.isValidUrl(url)) {
      console.log('Error: Please enter a valid URL');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const downloadResult = await downloaderService.downloadContent(url);
      setResult(downloadResult);
    } catch (error: any) {
      console.error('Download Failed:', error.message || 'Failed to process the URL');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDownload = async () => {
    if (!result?.downloadUrl) return;

    try {
      const supported = await Linking.canOpenURL(result.downloadUrl);
      if (supported) {
        await Linking.openURL(result.downloadUrl);
      } else {
        console.error('Error: Cannot open download link');
      }
    } catch (error) {
      console.error('Error: Failed to open download link');
    }
  };

  const clearResult = () => {
    setResult(null);
    setUrl('');
  };

  const platform = downloaderService.detectPlatform(url);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Content Downloader</Text>
        <Text style={styles.subtitle}>
          Download videos and content from social media platforms
        </Text>
      </View>

      <Card style={styles.inputCard}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Paste URL</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={url}
              onChangeText={setUrl}
              placeholder="https://youtube.com/watch?v=..."
              placeholderTextColor={theme.colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <TouchableOpacity style={styles.linkButton}>
              <LinkIcon size={20} color={theme.colors.textMuted} />
            </TouchableOpacity>
          </View>
          
          {url && platform !== 'Unknown' && (
            <View style={styles.platformIndicator}>
              <Text style={styles.platformText}>Platform: {platform}</Text>
            </View>
          )}
        </View>

        <GradientButton
          title={loading ? 'Processing...' : 'Download'}
          onPress={handleDownload}
          disabled={loading || !url.trim()}
          style={styles.downloadButton}
        />
      </Card>

      {loading && (
        <Card style={styles.loadingCard}>
          <LoadingSpinner size="small" />
          <Text style={styles.loadingText}>Processing your request...</Text>
        </Card>
      )}

      {result && (
        <Card style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>Download Ready</Text>
            <TouchableOpacity onPress={clearResult}>
              <Text style={styles.clearButton}>Clear</Text>
            </TouchableOpacity>
          </View>

          {result.thumbnail && (
            <Image
              source={{ uri: result.thumbnail }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          )}

          <Text style={styles.contentTitle} numberOfLines={2}>
            {result.title}
          </Text>

          <View style={styles.contentMeta}>
            {result.duration && (
              <View style={styles.metaItem}>
                <Play size={16} color={theme.colors.textMuted} />
                <Text style={styles.metaText}>{result.duration}</Text>
              </View>
            )}
            {result.quality && (
              <View style={styles.metaItem}>
                <Text style={styles.qualityBadge}>{result.quality}</Text>
              </View>
            )}
          </View>

          <GradientButton
            title="Open Download Link"
            onPress={handleOpenDownload}
            style={styles.openButton}
          />
        </Card>
      )}

      <Card style={styles.infoCard}>
        <Text style={styles.infoTitle}>Supported Platforms</Text>
        <View style={styles.platformsList}>
          {supportedPlatforms.map((platform) => (
            <View key={platform} style={styles.platformChip}>
              <Text style={styles.platformChipText}>{platform}</Text>
            </View>
          ))}
        </View>
        
        <Text style={styles.infoText}>
          Simply paste a URL from any supported platform and we will process it for download.
        </Text>
      </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.md,
    gap: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  inputCard: {
    gap: theme.spacing.lg,
  },
  inputContainer: {
    gap: theme.spacing.sm,
  },
  label: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    color: theme.colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  linkButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  platformIndicator: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    alignSelf: 'flex-start',
  },
  platformText: {
    ...theme.typography.small,
    color: theme.colors.text,
    fontWeight: '600',
  },
  downloadButton: {
    marginTop: theme.spacing.sm,
  },
  loadingCard: {
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  loadingText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  resultCard: {
    gap: theme.spacing.md,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resultTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
  },
  clearButton: {
    ...theme.typography.body,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  thumbnail: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.md,
  },
  contentTitle: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
    lineHeight: 24,
  },
  contentMeta: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    alignItems: 'center',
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
  qualityBadge: {
    ...theme.typography.small,
    color: theme.colors.text,
    backgroundColor: theme.colors.secondary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    fontWeight: '600',
  },
  openButton: {
    marginTop: theme.spacing.sm,
  },
  infoCard: {
    gap: theme.spacing.md,
  },
  infoTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
  },
  platformsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  platformChip: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  platformChipText: {
    ...theme.typography.caption,
    color: theme.colors.text,
    fontWeight: '600',
  },
  infoText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    lineHeight: 24,
  },
});