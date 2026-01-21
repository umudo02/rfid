import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { getAllEntries, listenToNewEntries } from '../services/entryService';
import { sendNotification } from '../services/notificationService';

export default function EntryList() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastNotifiedId, setLastNotifiedId] = useState(null);

  useEffect(() => {
    loadEntries();
    const unsubscribe = listenToNewEntries((newEntries) => {
      setEntries(newEntries);
      // Yeni giriş varsa bildirim gönder
      if (newEntries.length > 0 && newEntries[0].id !== lastNotifiedId) {
        const latestEntry = newEntries[0];
        sendNotification(
          'Eve Giriş Yapıldı',
          `${latestEntry.date} - ${latestEntry.time}`,
          { date: latestEntry.date, time: latestEntry.time }
        );
        setLastNotifiedId(latestEntry.id);
      }
    });
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [lastNotifiedId]);

  const loadEntries = async () => {
    try {
      setLoading(true);
      const data = await getAllEntries();
      setEntries(data);
    } catch (error) {
      console.error('Error loading entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  };

  const renderEntry = ({ item }) => (
    <View style={styles.entryCard}>
      <View style={styles.entryContent}>
        <View style={styles.dateRow}>
          <View style={styles.dateItem}>
            <Text style={styles.label}>Gün</Text>
            <Text style={styles.value}>{item.day}</Text>
          </View>
          <View style={styles.dateItem}>
            <Text style={styles.label}>Ay</Text>
            <Text style={styles.value}>{item.month}</Text>
          </View>
          <View style={styles.dateItem}>
            <Text style={styles.label}>Yıl</Text>
            <Text style={styles.value}>{item.year}</Text>
          </View>
        </View>
        <View style={styles.timeRow}>
          <View style={styles.timeItem}>
            <Text style={styles.label}>Saat</Text>
            <Text style={styles.value}>{String(item.hour).padStart(2, '0')}</Text>
          </View>
          <View style={styles.timeItem}>
            <Text style={styles.label}>Dakika</Text>
            <Text style={styles.value}>{String(item.minute).padStart(2, '0')}</Text>
          </View>
          <View style={styles.timeItem}>
            <Text style={styles.label}>Saniye</Text>
            <Text style={styles.value}>{String(item.second).padStart(2, '0')}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Veriler yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Giriş Kayıtları</Text>
      {entries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Henüz giriş kaydı yok</Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          renderItem={renderEntry}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    marginTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  listContent: {
    paddingBottom: 20,
  },
  entryCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  entryContent: {
    gap: 12,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dateItem: {
    alignItems: 'center',
    flex: 1,
  },
  timeItem: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    fontWeight: '500',
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
    color: '#4CAF50',
  },
});
