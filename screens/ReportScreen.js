import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as Location from 'expo-location';
import databaseService from '../services/DatabaseService';
import SyncService from '../services/SyncService';
import ValidationService from '../services/ValidationService';

const ReportScreen = ({ navigation, route }) => {
  const [title, setTitle] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [category, setCategory] = useState('Hardware');
  const [priority, setPriority] = useState('Medium');
  const [categories, setCategories] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { username, userId } = route.params || {};

  useEffect(() => {
    getCurrentLocation();
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const categoriesData = await databaseService.getCategories();
      setCategories(categoriesData);
      if (categoriesData.length > 0) {
        setCategory(categoriesData[0].name);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      // Request permission to access location
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Permission to access location was denied. You can still report issues without location data.'
        );
        setLocationLoading(false);
        return;
      }

      // Get current position
      let currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      
      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert(
        'Location Error',
        'Unable to get current location. You can still report issues without location data.'
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const saveIssue = async () => {
    // Comprehensive form validation
    const categoryNames = categories.map(cat => cat.name);
    const validation = ValidationService.validateIssueForm(
      title,
      issueDescription,
      category,
      priority,
      categoryNames
    );

    if (!validation.isValid) {
      Alert.alert(
        'Validation Error',
        ValidationService.formatValidationErrors(validation.allErrors)
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const issueData = {
        title: title.trim(),
        description: issueDescription.trim(),
        category: category,
        priority: priority,
        locationLatitude: location?.latitude || null,
        locationLongitude: location?.longitude || null,
        locationAddress: location?.address || 'Location not available',
        reportedBy: username || 'Unknown User',
      };

      // Use SyncService for offline-first issue creation
      const issueId = await SyncService.createIssueOffline(
        issueData.title,
        issueData.description,
        issueData.category,
        issueData.priority,
        userId,
        issueData.locationLatitude,
        issueData.locationLongitude,
        issueData.locationAddress,
        issueData.reportedBy
      );
      
      const networkStatus = SyncService.isNetworkAvailable() ? 
        'Issue reported and synced successfully!' : 
        'Issue saved locally. Will sync when online.';
      
      Alert.alert(
        'Success', 
        `Issue #${issueId} ${networkStatus}\n\nTitle: ${issueData.title}\nCategory: ${issueData.category}\nPriority: ${issueData.priority}`,
        [
          { text: 'Report Another', onPress: () => {
            setTitle('');
            setIssueDescription('');
            setCategory(categories[0]?.name || 'Hardware');
            setPriority('Medium');
          }},
          { text: 'Back to Dashboard', onPress: () => navigation.goBack() }
        ]
      );
    } catch (error) {
      console.error('Error saving issue:', error);
      Alert.alert('Error', 'Failed to save issue. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const refreshLocation = () => {
    getCurrentLocation();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Report Issue</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Issue Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Brief title for the issue"
            maxLength={100}
          />

          <Text style={styles.label}>Category *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={category}
              onValueChange={setCategory}
              style={styles.picker}
            >
              {categories.map((cat) => (
                <Picker.Item key={cat.id} label={cat.name} value={cat.name} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Priority *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={priority}
              onValueChange={setPriority}
              style={styles.picker}
            >
              <Picker.Item label="Low" value="Low" />
              <Picker.Item label="Medium" value="Medium" />
              <Picker.Item label="High" value="High" />
              <Picker.Item label="Critical" value="Critical" />
            </Picker>
          </View>
          
          <Text style={styles.label}>Issue Description *</Text>
          <TextInput
            style={styles.textArea}
            value={issueDescription}
            onChangeText={setIssueDescription}
            placeholder="Provide detailed description of the issue, steps to reproduce, and any error messages..."
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            maxLength={1000}
          />
          <Text style={styles.characterCount}>{issueDescription.length}/1000</Text>

          <View style={styles.locationSection}>
            <View style={styles.locationHeader}>
              <Text style={styles.label}>Current Location</Text>
              <TouchableOpacity 
                style={styles.refreshButton} 
                onPress={refreshLocation}
                disabled={locationLoading}
              >
                <Text style={styles.refreshButtonText}>
                  {locationLoading ? 'Getting...' : 'Refresh'}
                </Text>
              </TouchableOpacity>
            </View>
            
            {locationLoading ? (
              <View style={styles.locationInfo}>
                <ActivityIndicator size="small" color="#007AFF" />
                <Text style={styles.locationText}>Getting location...</Text>
              </View>
            ) : location ? (
              <View style={styles.locationInfo}>
                <Text style={styles.locationText}>
                  Latitude: {location.latitude.toFixed(6)}
                </Text>
                <Text style={styles.locationText}>
                  Longitude: {location.longitude.toFixed(6)}
                </Text>
              </View>
            ) : (
              <Text style={styles.locationError}>
                Location not available
              </Text>
            )}
          </View>

          <TouchableOpacity 
            style={[styles.saveButton, isSubmitting && styles.saveButtonDisabled]} 
            onPress={saveIssue}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.saveButtonText}>Save Issue</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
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
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  picker: {
    height: 50,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    height: 120,
    marginBottom: 5,
  },
  characterCount: {
    textAlign: 'right',
    fontSize: 12,
    color: '#666',
    marginBottom: 20,
  },
  locationSection: {
    marginBottom: 30,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#007AFF',
    borderRadius: 6,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  locationInfo: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  locationText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  locationError: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#34C759',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#A0A0A0',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default ReportScreen;