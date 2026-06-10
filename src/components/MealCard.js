import React from 'react';
import { TouchableOpacity, ImageBackground, Text, StyleSheet, Dimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SHADOWS } from '../theme/colors';
import { useFavorites } from '../context/FavoritesContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SPACING.lg * 2 - SPACING.md) / 2;
// للواجهة الأفقية داخل Home/نتائج البحث نحتاج بطاقة أصغر وأوضح
const HORIZONTAL_CARD_WIDTH = Math.max(160, CARD_WIDTH);

export default function MealCard({ meal, onPress }) {
  const { strMeal, strMealThumb, idMeal } = meal;
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  const favorited = isFavorite(idMeal);

  const toggleFavorite = () => {
    if (favorited) {
      removeFavorite(idMeal);
    } else {
      addFavorite(meal);
    }
  };

  return (
    <TouchableOpacity style={[styles.card, SHADOWS.small]} onPress={onPress} activeOpacity={0.9}>
      <ImageBackground
        source={{ uri: strMealThumb }}
        style={styles.image}
        imageStyle={styles.imageStyle}
        resizeMode="cover"
      >
        <LinearGradient colors={COLORS.gradientOverlay} style={styles.gradient}>
          <TouchableOpacity style={styles.favoriteBadge} onPress={toggleFavorite} activeOpacity={0.7}>
            <Ionicons
              name={favorited ? 'heart' : 'heart-outline'}
              size={18}
              color={favorited ? COLORS.primary : COLORS.textPrimary}
            />
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={2}>
            {strMeal}
          </Text>
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: HORIZONTAL_CARD_WIDTH,
    height: 200,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    marginBottom: SPACING.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  image: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'stretch',
  },
  imageStyle: {
    borderRadius: 18,
  },
  imageContent: {
    flex: 1,
  },
  gradient: {
    height: '100%',
    width: '100%',
    justifyContent: 'flex-end',
    padding: SPACING.sm,
  },
  favoriteBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.transparentBorder,
    zIndex: 10,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    lineHeight: 20,
  },
});
