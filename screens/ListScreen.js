import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import databaseService from '../services/DatabaseService';
import SyncService from '../services/SyncService';

const ListScreen = ({ navigation, route }) => {
  const [issues, setIssues] = useState([]);
  const [filteredIssues, setFilteredIssues] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const { username, userId } = route.params || {};

  useEffect(() => {
    loadIssues();
  }, []);

  useEffect(() => {
    filterIssues();
  }, [issues, searchQuery, statusFilter, priorityFilter]);

  const loadIssues = async () => {
    try {
      setIsLoading(true);
      const issuesData = await databaseService.getIssues();
      setIssues(issuesData);
    } catch (error) {
      console.error('Failed to load issues:', error);
      Alert.alert('Error', 'Failed to load issues. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadIssues();
    setIsRefreshing(false);
  };

  const filterIssues = () => {
    let filtered = issues;

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(issue => 
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by status
    if (statusFilter !== 'All') {
      filtered = filtered.filter(issue => issue.status === statusFilter);
    }

    // Filter by priority
    if (priorityFilter !== 'All') {
      filtered = filtered.filter(issue => issue.priority === priorityFilter);
    }

    setFilteredIssues(filtered);
  };

  const updateIssueStatus = async (issueId, newStatus) => {
    try {
      // Use SyncService for offline-first status updates
      await SyncService.updateIssueStatusOffline(issueId, newStatus);
      
      // Show appropriate message based on network status
      const networkStatus = SyncService.isNetworkAvailable();
      if (!networkStatus) {
        Alert.alert('Offline Mode', 'Status updated locally. Will sync when online.');
      }
      
      // Refresh the list to show updated status
      await loadIssues();
      
      if (networkStatus) {
        Alert.alert('Success', `Issue status updated to ${newStatus}`);
      }
    } catch (error) {
      console.error('Failed to update issue status:', error);
      Alert.alert('Error', 'Failed to update issue status. Please try again.');
    }
  };

  const showStatusUpdateOptions = (issue) => {
    const statusOptions = ['Open', 'In Progress', 'Resolved'];
    const buttons = statusOptions
      .filter(status => status !== issue.status)
      .map(status => ({
        text: `Mark as ${status}`,
        onPress: () => updateIssueStatus(issue.id, status)
      }));
    
    buttons.push({ text: 'Cancel', style: 'cancel' });
    
    Alert.alert(
      'Update Status',
      `Current status: ${issue.status}\nSelect new status:`,
      buttons
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      onPress={() => showStatusUpdateOptions(item)}
    >
      <View style={styles.itemHeader}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <View style={styles.badgeContainer}>
          <Text style={[styles.statusBadge, getStatusStyle(item.status)]}>
            {item.status}
          </Text>
          <Text style={[styles.priorityBadge, getPriorityStyle(item.priority)]}>
            {item.priority}
          </Text>
        </View>
      </View>
      <Text style={styles.itemCategory}>{item.category}</Text>
      <Text style={styles.itemDescription} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.itemFooter}>
        <Text style={styles.itemReporter}>By: {item.reportedBy}</Text>
        <Text style={styles.itemDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'Critical':
        return styles.criticalPriority;
      case 'High':
        return styles.highPriority;
      case 'Medium':
        return styles.mediumPriority;
      case 'Low':
        return styles.lowPriority;
      default:
        return {};
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Open':
        return styles.openStatus;
      case 'In Progress':
        return styles.inProgressStatus;
      case 'Resolved':
        return styles.resolvedStatus;
      default:
        return {};
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading issues...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Issues List ({filteredIssues.length})</Text>
      </View>
      
      <View style={styles.filtersContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search issues..."
        />
        
        <View style={styles.filterRow}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Status:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={statusFilter}
                onValueChange={setStatusFilter}
                style={styles.picker}
              >
                <Picker.Item label="All" value="All" />
                <Picker.Item label="Open" value="Open" />
                <Picker.Item label="In Progress" value="In Progress" />
                <Picker.Item label="Resolved" value="Resolved" />
              </Picker>
            </View>
          </View>
          
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Priority:</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={priorityFilter}
                onValueChange={setPriorityFilter}
                style={styles.picker}
              >
                <Picker.Item label="All" value="All" />
                <Picker.Item label="Critical" value="Critical" />
                <Picker.Item label="High" value="High" />
                <Picker.Item label="Medium" value="Medium" />
                <Picker.Item label="Low" value="Low" />
              </Picker>
            </View>
          </View>
        </View>
      </View>
      
      <FlatList
        data={filteredIssues}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No issues found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery || statusFilter !== 'All' || priorityFilter !== 'All'
                ? 'Try adjusting your filters'
                : 'No issues have been reported yet'}
            </Text>
          </View>
        }
      />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    marginBottom: 15,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterItem: {
    flex: 1,
    marginHorizontal: 5,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    backgroundColor: '#f9f9f9',
  },
  picker: {
    height: 40,
  },
  list: {
    flex: 1,
    padding: 15,
  },
  itemContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  badgeContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    textAlign: 'center',
    marginBottom: 4,
    minWidth: 70,
  },
  priorityBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    textAlign: 'center',
    minWidth: 60,
  },
  itemCategory: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 6,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemReporter: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  itemDate: {
    fontSize: 12,
    color: '#888',
  },
  // Status styles
  openStatus: {
    backgroundColor: '#FFF3E0',
    color: '#F57C00',
  },
  inProgressStatus: {
    backgroundColor: '#E3F2FD',
    color: '#1976D2',
  },
  resolvedStatus: {
    backgroundColor: '#E8F5E8',
    color: '#388E3C',
  },
  // Priority styles
  criticalPriority: {
    backgroundColor: '#FFEBEE',
    color: '#C62828',
  },
  highPriority: {
    backgroundColor: '#FFE5E5',
    color: '#D32F2F',
  },
  mediumPriority: {
    backgroundColor: '#FFF3E0',
    color: '#F57C00',
  },
  lowPriority: {
    backgroundColor: '#E8F5E8',
    color: '#388E3C',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});

export default ListScreen;