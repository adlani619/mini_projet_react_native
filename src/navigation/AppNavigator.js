import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

import HomeScreen from '../screens/HomeScreen';
import CategoryMealsScreen from '../screens/CategoryMealsScreen';
import MealDetailScreen from '../screens/MealDetailScreen';
import FavoritesScreen from '../screens/FavoritesScreen';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const FavoritesStack = createNativeStackNavigator();

const HomeStackScreen = () => (
  <HomeStack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: COLORS.background },
      headerTintColor: COLORS.textPrimary,
      headerTitleStyle: { fontWeight: 'bold' },
      headerShadowVisible: false,
    }}
  >
    <HomeStack.Screen 
      name="Home" 
      component={HomeScreen} 
      options={{ headerShown: false }} 
    />
    <HomeStack.Screen 
      name="CategoryMeals" 
      component={CategoryMealsScreen} 
      options={({ route }) => ({ 
        title: route.params.categoryName,
        headerBackTitleVisible: false,
      })} 
    />
    <HomeStack.Screen 
      name="MealDetail" 
      component={MealDetailScreen} 
      options={{ headerShown: false }} // Custom header with floating back button
    />
  </HomeStack.Navigator>
);

const FavoritesStackScreen = () => (
  <FavoritesStack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: COLORS.background },
      headerTintColor: COLORS.textPrimary,
      headerTitleStyle: { fontWeight: 'bold' },
      headerShadowVisible: false,
    }}
  >
    <FavoritesStack.Screen 
      name="Favorites" 
      component={FavoritesScreen} 
      options={{ title: 'Mes Favoris' }} 
    />
    <FavoritesStack.Screen 
      name="MealDetail" 
      component={MealDetailScreen} 
      options={{ headerShown: false }} 
    />
  </FavoritesStack.Navigator>
);

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'HomeTab') {
            iconName = focused ? 'fast-food' : 'fast-food-outline';
          } else if (route.name === 'FavoritesTab') {
            iconName = focused ? 'heart' : 'heart-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeStackScreen} 
        options={{ title: 'Découvrir' }} 
      />
      <Tab.Screen 
        name="FavoritesTab" 
        component={FavoritesStackScreen} 
        options={{ title: 'Favoris' }} 
      />
    </Tab.Navigator>
  );
}
