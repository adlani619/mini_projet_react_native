import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import YoutubeIframe from 'react-native-youtube-iframe';
import { Ionicons } from '@expo/vector-icons';
import { getMealDetailsById } from '../api/mealApi';
import { COLORS, SPACING, SHADOWS } from '../theme/colors';
import { useFavorites } from '../context/FavoritesContext';
import Loader from '../components/Loader';

export default function MealDetailScreen({ route, navigation }) {
  const { mealId } = route.params;
  const [meal, setMeal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [activeTab, setActiveTab] = useState('ingredients'); // 'ingredients' or 'instructions'
  const [checkedIngredients, setCheckedIngredients] = useState({});

  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    fetchMealDetails();
  }, [mealId]);

  const fetchMealDetails = async () => {
    try {
      setIsLoading(true);
      setIsError(false);
      const data = await getMealDetailsById(mealId);
      if (data) {
        setMeal(data);
      } else {
        setIsError(true);
      }
    } catch (error) {
      console.error('Error fetching meal details:', error);
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goAsync ? navigation.goAsync() : navigation.goBack();
  };

  const toggleFavorite = () => {
    if (!meal) return;
    if (isFavorite(meal.idMeal)) {
      removeFavorite(meal.idMeal);
    } else {
      addFavorite(meal);
    }
  };

  const toggleIngredient = (id) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const extractYoutubeId = (url) => {
    if (!url) return null;

    // Examples:
    // https://www.youtube.com/watch?v=VIDEO_ID
    // https://youtu.be/VIDEO_ID
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([\w-]{11})/
    );
    return match?.[1] || null;
  };

  const getYoutubeId = () => extractYoutubeId(meal?.strYoutube);


  if (isLoading) {
    return <Loader message="Chargement des détails de la recette..." />;
  }

  if (isError || !meal) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Impossible de charger les détails de cette recette.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchMealDetails}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Parse ingredients and measures
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredientName = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredientName && ingredientName.trim() !== '') {
      ingredients.push({
        id: i,
        name: ingredientName.trim(),
        measure: measure ? measure.trim() : '',
      });
    }
  }

  // Parse instructions into steps
  const instructionsArray = meal.strInstructions
    ? meal.strInstructions
        .split(/\r?\n/)
        .filter((step) => step.trim().length > 0)
        .map((step) => step.replace(/^\d+\.\s*/, '').trim())
    : [];

  const favorited = isFavorite(meal.idMeal);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Floating Header */}
      <SafeAreaView style={styles.floatingHeaderContainer}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.iconButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={toggleFavorite}>
            <Ionicons
              name={favorited ? 'heart' : 'heart-outline'}
              size={24}
              color={favorited ? COLORS.primary : COLORS.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Cover Image */}
        <Image source={{ uri: meal.strMealThumb }} style={styles.coverImage} />

        {/* Details Sheet */}
        <View style={styles.detailsContainer}>
          <Text style={styles.mealName}>{meal.strMeal}</Text>

          {/* Badges */}
          <View style={styles.badgeRow}>
            {meal.strCategory && (
              <View style={styles.badge}>
                <Ionicons name="restaurant-outline" size={14} color={COLORS.primary} />
                <Text style={styles.badgeText}>{meal.strCategory}</Text>
              </View>
            )}
            {meal.strArea && (
              <View style={styles.badge}>
                <Ionicons name="globe-outline" size={14} color={COLORS.secondary} />
                <Text style={styles.badgeText}>{meal.strArea}</Text>
              </View>
            )}
          </View>

          {/* Tabs Navigator */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'ingredients' && styles.activeTab]}
              onPress={() => setActiveTab('ingredients')}
            >
              <Text
                style={[styles.tabText, activeTab === 'ingredients' && styles.activeTabText]}
              >
                Ingrédients
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'instructions' && styles.activeTab]}
              onPress={() => setActiveTab('instructions')}
            >
              <Text
                style={[styles.tabText, activeTab === 'instructions' && styles.activeTabText]}
              >
                Instructions
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tab Content */}
          <View style={styles.tabContentContainer}>
            {activeTab === 'ingredients' ? (
              <View>
                <Text style={styles.tabHeader}>Liste des ingrédients ({ingredients.length})</Text>
                {ingredients.map((item) => {
                  const isChecked = !!checkedIngredients[item.id];
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.ingredientItem, isChecked && styles.checkedItem]}
                      onPress={() => toggleIngredient(item.id)}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={isChecked ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isChecked ? COLORS.accent : COLORS.textSecondary}
                      />
                      <Text
                        style={[
                          styles.ingredientText,
                          isChecked && styles.checkedIngredientText,
                        ]}
                      >
                        {item.name}
                      </Text>
                      {item.measure ? (
                        <Text style={styles.measureText}>{item.measure}</Text>
                      ) : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View>
                <Text style={styles.tabHeader}>Instructions de préparation</Text>
                {instructionsArray.map((step, index) => (
                  <View key={index} style={styles.stepContainer}>
                    <View style={styles.stepNumberContainer}>
                      <Text style={styles.stepNumber}>{index + 1}</Text>
                    </View>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* YouTube Video (in-app) */}
          {getYoutubeId() ? (
            <View style={[styles.youtubeContainer, SHADOWS.medium]}>
              <View style={styles.youtubeHeaderRow}>
                <Ionicons name="logo-youtube" size={22} color="#FF0000" />
                <Text style={styles.youtubeTitle}>Regarder la vidéo</Text>
              </View>

              <YoutubeIframe
                height={220}
                width="100%"
                videoId={getYoutubeId()}
                play={false}
              />
            </View>
          ) : meal.strYoutube ? (
            <TouchableOpacity
              style={[styles.youtubeButton, SHADOWS.medium]}
              onPress={() => Linking.openURL(meal.strYoutube)}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-youtube" size={24} color="#FF0000" />
              <Text style={styles.youtubeButtonText}>Regarder sur YouTube</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  floatingHeaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: StatusBar.currentHeight ? 8 : 12,
  },
  iconButton: {
    backgroundColor: 'rgba(13, 13, 14, 0.6)',
    borderRadius: 22,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.transparentBorder,
  },
  scrollContent: {
    paddingBottom: SPACING.xl * 2,
  },
  coverImage: {
    width: '100%',
    height: 340,
    backgroundColor: COLORS.surface,
  },
  detailsContainer: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -32,
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  mealName: {
    color: COLORS.textPrimary,
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
    lineHeight: 34,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
    flexWrap: 'wrap',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: SPACING.sm,
    marginBottom: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  badgeText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.transparentBorder,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  tabContentContainer: {
    minHeight: 200,
  },
  tabHeader: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  checkedItem: {
    opacity: 0.65,
    borderColor: 'transparent',
    backgroundColor: 'rgba(26, 26, 30, 0.4)',
  },
  ingredientText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    flex: 1,
    marginLeft: SPACING.sm,
  },
  checkedIngredientText: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  measureText: {
    color: COLORS.primaryLight,
    fontWeight: '600',
    fontSize: 14,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  stepNumberContainer: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 14,
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.transparentBorder,
  },
  stepNumber: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  stepText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  youtubeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  youtubeButtonText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: SPACING.sm,
  },
  youtubeContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.lg,
    overflow: 'hidden',
  },
  youtubeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  youtubeTitle: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: SPACING.sm,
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
});
