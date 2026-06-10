import React from 'react';
import { TouchableOpacity, Image, Text, StyleSheet, View } from 'react-native';
import { COLORS, SHADOWS, SPACING } from '../theme/colors';

export default function CategoryCard({ category, onPress, isSelected = false }) {
  const { strCategory, strCategoryThumb } = category;

  return (
    <TouchableOpacity style={[styles.card, SHADOWS.small]} onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.imageWrap, isSelected ? styles.imageWrapSelected : null]}>
        <Image source={{ uri: strCategoryThumb }} style={styles.image} resizeMode="cover" />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {strCategory}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 150,
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: 'transparent',
    marginRight: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  imageWrap: {
    width: 130,
    height: 130,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  imageWrapSelected: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    backgroundColor: COLORS.surface,
    // نستخدم تظليل خفيف بدل جعل الخلفية حمراء بالكامل
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    elevation: 6,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  title: {
    marginTop: SPACING.sm,
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    width: 130,
  },
});

