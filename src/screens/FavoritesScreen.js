import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../context/FavoritesContext';
import { COLORS, SPACING } from '../theme/colors';
import MealCard from '../components/MealCard';

export default function FavoritesScreen({ navigation }) {
  const { favorites } = useFavorites();

  const handleMealPress = (mealId) => {
    navigation.navigate('MealDetail', { mealId });
  };

  if (favorites.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.iconContainer}>
          <Ionicons name="heart-outline" size={50} color={COLORS.primary} />
        </View>
        <Text style={styles.emptyTitle}>Aucun favori pour le moment</Text>
        <Text style={styles.emptySubtitle}>
          Parcourez nos catégories et ajoutez des recettes à vos favoris en cliquant sur le cœur !
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.idMeal}
        renderItem={({ item }) => (
          <MealCard meal={item} onPress={() => handleMealPress(item.idMeal)} />
        )}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
  },
  listContent: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  row: {
    justifyContent: 'space-between',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
  },
  iconContainer: {
    backgroundColor: 'rgba(255, 107, 74, 0.1)',
    borderRadius: 40,
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACING.lg,
  },
});
