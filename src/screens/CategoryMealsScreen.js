import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, Text, TouchableOpacity } from 'react-native';
import { getMealsByCategory } from '../api/mealApi';
import { COLORS, SPACING } from '../theme/colors';
import MealCard from '../components/MealCard';
import Loader from '../components/Loader';

export default function CategoryMealsScreen({ route, navigation }) {
  const { categoryName } = route.params;
  const [meals, setMeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchMeals();
  }, [categoryName]);

  const fetchMeals = async () => {
    try {
      setIsLoading(true);
      setIsError(false);
      const data = await getMealsByCategory(categoryName);
      setMeals(data);
    } catch (error) {
      console.error('Error in fetchMeals:', error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMealPress = (mealId) => {
    navigation.navigate('MealDetail', { mealId });
  };

  if (isLoading) {
    return <Loader message={`Recettes ${categoryName}...`} />;
  }

  if (isError) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Une erreur est survenue lors de la récupération des données.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchMeals} activeOpacity={0.8}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={meals}
        keyExtractor={(item) => item.idMeal}
        renderItem={({ item }) => (
          <MealCard meal={item} onPress={() => handleMealPress(item.idMeal)} />
        )}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>Aucune recette pour cette catégorie.</Text>
          </View>
        }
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
  horizontalList: {
    flexGrow: 0,
  },
  horizontalListContent: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  errorText: {
    color: COLORS.primary,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: SPACING.md,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
  },
});
