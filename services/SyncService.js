import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import DatabaseService from './DatabaseService';

class SyncService {
  constructor() {
    this.isOnline = true;
    this.syncQueue = [];
    this.isInitialized = false;
    this.init();
  }

  async init() {
    try {
      // Monitor network connectivity
      NetInfo.addEventListener(state => {
        this.isOnline = state.isConnected;
        if (this.isOnline && this.syncQueue.length > 0) {
          this.processSyncQueue();
        }
      });

      // Load pending sync items from storage
      await this.loadSyncQueue();
      this.isInitialized = true;
    } catch (error) {
      console.error('SyncService initialization error:', error);
    }
  }

  async loadSyncQueue() {
    try {
      const queueData = await AsyncStorage.getItem('syncQueue');
      if (queueData) {
        this.syncQueue = JSON.parse(queueData);
      }
    } catch (error) {
      console.error('Error loading sync queue:', error);
    }
  }

  async saveSyncQueue() {
    try {
      await AsyncStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Error saving sync queue:', error);
    }
  }

  async addToSyncQueue(action, data) {
    const syncItem = {
      id: Date.now().toString(),
      action,
      data,
      timestamp: new Date().toISOString(),
      retryCount: 0,
      maxRetries: 3
    };

    this.syncQueue.push(syncItem);
    await this.saveSyncQueue();

    // If online, try to sync immediately
    if (this.isOnline) {
      await this.processSyncQueue();
    }
  }

  async processSyncQueue() {
    if (!this.isOnline || this.syncQueue.length === 0) {
      return;
    }

    const itemsToProcess = [...this.syncQueue];
    
    for (const item of itemsToProcess) {
      try {
        await this.processSync(item);
        // Remove successful item from queue
        this.syncQueue = this.syncQueue.filter(queueItem => queueItem.id !== item.id);
      } catch (error) {
        console.error('Sync error for item:', item.id, error);
        
        // Increment retry count
        const queueItem = this.syncQueue.find(q => q.id === item.id);
        if (queueItem) {
          queueItem.retryCount++;
          
          // Remove item if max retries exceeded
          if (queueItem.retryCount >= queueItem.maxRetries) {
            this.syncQueue = this.syncQueue.filter(q => q.id !== item.id);
            console.warn('Max retries exceeded for sync item:', item.id);
          }
        }
      }
    }

    await this.saveSyncQueue();
  }

  async processSync(item) {
    switch (item.action) {
      case 'CREATE_ISSUE':
        // In a real app, this would sync with a remote server
        // For now, we'll just ensure it's in the local database
        await DatabaseService.createIssue({
          title: item.data.title,
          description: item.data.description,
          category: item.data.category,
          priority: item.data.priority,
          locationLatitude: item.data.locationLatitude || null,
          locationLongitude: item.data.locationLongitude || null,
          locationAddress: item.data.locationAddress || 'Location not available',
          reportedBy: item.data.reportedBy || 'Unknown User'
        });
        break;
      
      case 'UPDATE_ISSUE_STATUS':
        await DatabaseService.updateIssueStatus(item.data.issueId, item.data.status);
        break;
      
      case 'CREATE_USER':
        await DatabaseService.createUser(
          item.data.username,
          item.data.password,
          item.data.role
        );
        break;
      
      default:
        console.warn('Unknown sync action:', item.action);
    }
  }

  // Offline-first methods
  async createIssueOffline(title, description, category, priority, userId, locationLatitude = null, locationLongitude = null, locationAddress = 'Location not available', reportedBy = 'Unknown User') {
    try {
      // Always save to local database first
      const issueData = {
        title,
        description,
        category,
        priority,
        locationLatitude,
        locationLongitude,
        locationAddress,
        reportedBy
      };
      
      const issueId = await DatabaseService.createIssue(issueData);
      
      // Add to sync queue for later server sync
      await this.addToSyncQueue('CREATE_ISSUE', {
        ...issueData,
        userId,
        localId: issueId
      });
      
      return issueId;
    } catch (error) {
      console.error('Error creating issue offline:', error);
      throw error;
    }
  }

  async updateIssueStatusOffline(issueId, status) {
    try {
      // Update local database first
      await DatabaseService.updateIssueStatus(issueId, status);
      
      // Add to sync queue
      await this.addToSyncQueue('UPDATE_ISSUE_STATUS', {
        issueId,
        status
      });
    } catch (error) {
      console.error('Error updating issue status offline:', error);
      throw error;
    }
  }

  async createUserOffline(username, password, role) {
    try {
      // Create user locally first
      const userId = await DatabaseService.createUser(username, password, role);
      
      // Add to sync queue
      await this.addToSyncQueue('CREATE_USER', {
        username,
        password,
        role,
        localId: userId
      });
      
      return userId;
    } catch (error) {
      console.error('Error creating user offline:', error);
      throw error;
    }
  }

  // Network status methods
  isNetworkAvailable() {
    return this.isOnline;
  }

  getPendingSyncCount() {
    return this.syncQueue.length;
  }

  async forcSync() {
    if (this.isOnline) {
      await this.processSyncQueue();
    }
    return this.syncQueue.length;
  }

  // Error handling and recovery
  async clearSyncQueue() {
    this.syncQueue = [];
    await this.saveSyncQueue();
  }

  async getSyncStatus() {
    return {
      isOnline: this.isOnline,
      pendingItems: this.syncQueue.length,
      lastSyncAttempt: this.syncQueue.length > 0 ? 
        Math.max(...this.syncQueue.map(item => new Date(item.timestamp).getTime())) : null
    };
  }
}

// Export singleton instance
const syncService = new SyncService();
export default syncService;