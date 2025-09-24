import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { MessageCircle, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../core/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';
import { User } from '../../models';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { theme } from '../../core/theme';

interface ChatPreview {
  user: User;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
}

export function ChatScreen() {
  const insets = useSafeAreaInsets();
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUserList, setShowUserList] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadChats();
    loadUsers();
  }, []);

  const loadChats = async () => {
    if (!user) return;

    try {
      // Get recent messages for current user
      const { data: messages, error } = await supabase
        .from('messages')
        .select(`
          *,
          sender:profiles!messages_sender_id_fkey(*),
          receiver:profiles!messages_receiver_id_fkey(*)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group messages by chat partner
      const chatMap = new Map<string, ChatPreview>();
      
      messages?.forEach((message) => {
        const partnerId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        const partner = message.sender_id === user.id ? message.receiver : message.sender;
        
        if (!chatMap.has(partnerId)) {
          chatMap.set(partnerId, {
            user: partner,
            lastMessage: message.content,
            lastMessageTime: message.created_at,
            unreadCount: message.sender_id !== user.id ? 1 : 0,
          });
        }
      });

      setChats(Array.from(chatMap.values()));
    } catch (error) {
      console.error('Error loading chats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user?.id || '')
        .limit(20);

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };



  const startChat = (chatUser: User) => {
    // Navigate to chat detail screen
    console.log('Start chat with:', chatUser.username);
    setShowUserList(false);
  };

  const renderChatItem = ({ item }: { item: ChatPreview }) => (
    <TouchableOpacity onPress={() => startChat(item.user)}>
      <Card style={styles.chatCard}>
        <View style={styles.chatHeader}>
          <Image
            source={{ uri: item.user.avatar || 'https://via.placeholder.com/50x50' }}
            style={styles.userAvatar}
          />
          <View style={styles.chatInfo}>
            <View style={styles.chatTitleRow}>
              <Text style={styles.username}>{item.user.username}</Text>
              {item.lastMessageTime && (
                <Text style={styles.messageTime}>
                  {new Date(item.lastMessageTime).toLocaleDateString()}
                </Text>
              )}
            </View>
            {item.lastMessage && (
              <Text style={styles.lastMessage} numberOfLines={1}>
                {item.lastMessage}
              </Text>
            )}
          </View>
          {item.unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  const renderUserItem = ({ item }: { item: User }) => (
    <TouchableOpacity onPress={() => startChat(item)}>
      <Card style={styles.userCard}>
        <Image
          source={{ uri: item.avatar || 'https://via.placeholder.com/40x40' }}
          style={styles.userAvatarSmall}
        />
        <Text style={styles.userUsername}>{item.username}</Text>
      </Card>
    </TouchableOpacity>
  );

  if (loading && chats.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => setShowUserList(!showUserList)}
        >
          <Search size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>

      {showUserList && (
        <View style={styles.userListContainer}>
          <Text style={styles.sectionTitle}>Start a conversation</Text>
          <FlatList
            data={users}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.userList}
          />
        </View>
      )}

      {chats.length === 0 ? (
        <View style={styles.emptyState}>
          <MessageCircle size={64} color={theme.colors.textMuted} />
          <Text style={styles.emptyTitle}>No Messages Yet</Text>
          <Text style={styles.emptyText}>
            Start a conversation with someone from the community.
          </Text>
          <TouchableOpacity
            style={styles.startChatButton}
            onPress={() => setShowUserList(true)}
          >
            <Text style={styles.startChatButtonText}>Find People to Chat</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={chats}
          renderItem={renderChatItem}
          keyExtractor={(item) => item.user.id}
          contentContainerStyle={styles.chatsList}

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  title: {
    ...theme.typography.h2,
    color: theme.colors.text,
  },
  searchButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.full,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userListContainer: {
    padding: theme.spacing.md,
    paddingTop: 0,
  },
  sectionTitle: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  userList: {
    gap: theme.spacing.sm,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    minWidth: 120,
  },
  userAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  userUsername: {
    ...theme.typography.caption,
    color: theme.colors.text,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  emptyTitle: {
    ...theme.typography.h3,
    color: theme.colors.text,
  },
  emptyText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  startChatButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  startChatButtonText: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
  },
  chatsList: {
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  chatCard: {
    padding: theme.spacing.md,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  chatInfo: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  chatTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  username: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: '600',
  },
  messageTime: {
    ...theme.typography.small,
    color: theme.colors.textMuted,
  },
  lastMessage: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  unreadBadge: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xs,
  },
  unreadCount: {
    ...theme.typography.small,
    color: theme.colors.text,
    fontWeight: 'bold',
    fontSize: 10,
  },
});