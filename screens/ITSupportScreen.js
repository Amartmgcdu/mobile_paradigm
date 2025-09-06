import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import databaseService from '../services/DatabaseService';

const ITSupportScreen = ({ navigation, route }) => {
  const { username, userId } = route.params || {};
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setIsLoading(true);
      const statsData = await databaseService.getIssueStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadStats();
    setIsRefreshing(false);
  };

  const handleLogout = () => {
    // Clear session state and navigate back to login
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const handleReportIssue = () => {
    navigation.navigate('Report', { username, userId });
  };

  const handleViewList = () => {
    navigation.navigate('List', { username, userId });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.welcomeText}>IT Support Dashboard</Text>
          {username && (
            <Text style={styles.usernameText}>Welcome, {username}</Text>
          )}
        </View>

        {stats && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>Issue Statistics</Text>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, styles.totalCard]}>
                <Text style={styles.statNumber}>{stats.total || 0}</Text>
                <Text style={styles.statLabel}>Total Issues</Text>
              </View>
              <View style={[styles.statCard, styles.openCard]}>
                <Text style={styles.statNumber}>{stats.open || 0}</Text>
                <Text style={styles.statLabel}>Open</Text>
              </View>
              <View style={[styles.statCard, styles.inProgressCard]}>
                <Text style={styles.statNumber}>{stats.inProgress || 0}</Text>
                <Text style={styles.statLabel}>In Progress</Text>
              </View>
              <View style={[styles.statCard, styles.resolvedCard]}>
                <Text style={styles.statNumber}>{stats.resolved || 0}</Text>
                <Text style={styles.statLabel}>Resolved</Text>
              </View>
            </View>
            
            <View style={styles.priorityStats}>
              <Text style={styles.priorityTitle}>Priority Breakdown</Text>
              <View style={styles.priorityRow}>
                <View style={styles.priorityItem}>
                  <View style={[styles.priorityDot, styles.criticalDot]} />
                  <Text style={styles.priorityText}>Critical: {stats.critical || 0}</Text>
                </View>
                <View style={styles.priorityItem}>
                  <View style={[styles.priorityDot, styles.highDot]} />
                  <Text style={styles.priorityText}>High: {stats.high || 0}</Text>
                </View>
              </View>
              <View style={styles.priorityRow}>
                <View style={styles.priorityItem}>
                  <View style={[styles.priorityDot, styles.mediumDot]} />
                  <Text style={styles.priorityText}>Medium: {stats.medium || 0}</Text>
                </View>
                <View style={styles.priorityItem}>
                  <View style={[styles.priorityDot, styles.lowDot]} />
                  <Text style={styles.priorityText}>Low: {stats.low || 0}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
        
        <View style={styles.actionsContainer}>
          <Text style={styles.actionsTitle}>Quick Actions</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={handleReportIssue}>
            <Text style={styles.primaryButtonText}>📝 Report New Issue</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.secondaryButton} onPress={handleViewList}>
            <Text style={styles.secondaryButtonText}>📋 View All Issues</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.secondaryButton} 
            onPress={() => navigation.navigate('List', { username, userId, statusFilter: 'Open' })}
          >
            <Text style={styles.secondaryButtonText}>🔥 View Open Issues</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  usernameText: {
    fontSize: 16,
    color: '#666',
  },
  statsContainer: {
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: '48%',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  totalCard: {
    backgroundColor: '#E3F2FD',
  },
  openCard: {
    backgroundColor: '#FFF3E0',
  },
  inProgressCard: {
    backgroundColor: '#E8F5E8',
  },
  resolvedCard: {
    backgroundColor: '#F3E5F5',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  priorityStats: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 15,
  },
  priorityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priorityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  priorityDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  criticalDot: {
    backgroundColor: '#C62828',
  },
  highDot: {
    backgroundColor: '#D32F2F',
  },
  mediumDot: {
    backgroundColor: '#F57C00',
  },
  lowDot: {
    backgroundColor: '#388E3C',
  },
  priorityText: {
    fontSize: 14,
    color: '#666',
  },
  actionsContainer: {
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  secondaryButtonText: {
    color: '#495057',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    margin: 15,
    marginTop: 5,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ITSupportScreen;