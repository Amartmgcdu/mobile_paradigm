import React from 'react';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import ListScreen from '../screens/ListScreen';

// Mock navigation
const mockNavigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
};

// Helper function to render ListScreen with navigation
const renderListScreen = () => {
  return render(
    <NavigationContainer>
      <ListScreen navigation={mockNavigation} />
    </NavigationContainer>
  );
};

describe('ListScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders the correct number of items (5)', () => {
    const { getAllByText } = renderListScreen();
    
    // Check that all 5 hardcoded items are rendered
    const expectedItems = [
      'Network Configuration Issue',
      'Software Installation Request', 
      'Hardware Replacement',
      'User Account Setup',
      'System Performance Optimization'
    ];
    
    expectedItems.forEach(item => {
      expect(getAllByText(item)).toHaveLength(1);
    });
    
    // Verify we have exactly 5 items by checking priority labels
    const highPriorityItems = getAllByText('High');
    const mediumPriorityItems = getAllByText('Medium');
    const lowPriorityItems = getAllByText('Low');
    
    // Should have 2 High, 2 Medium, 1 Low = 5 total items
    expect(highPriorityItems).toHaveLength(2);
    expect(mediumPriorityItems).toHaveLength(2);
    expect(lowPriorityItems).toHaveLength(1);
  });

  test('renders the screen title', () => {
    const { getByText } = renderListScreen();
    expect(getByText('IT Support Issues')).toBeTruthy();
  });

  test('renders back button', () => {
    const { getByText } = renderListScreen();
    expect(getByText('← Back')).toBeTruthy();
  });

  test('displays all priority levels correctly', () => {
    const { getAllByText } = renderListScreen();
    
    // Check that priority labels are displayed
    expect(getAllByText('High')).toBeTruthy();
    expect(getAllByText('Medium')).toBeTruthy();
    expect(getAllByText('Low')).toBeTruthy();
  });
});

// Additional test for App component structure
describe('App Structure', () => {
  test('ListScreen component exports correctly', () => {
    expect(ListScreen).toBeDefined();
    expect(typeof ListScreen).toBe('function');
  });
});