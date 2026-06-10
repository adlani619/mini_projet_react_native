import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { getCategories, searchMealsByName, getMealsByCategory } from '../api/mealApi';
import { COLORS, SPACING } from '../theme/colors';
import SearchBar from '../components/SearchBar';
import CategoryCard from '../components/CategoryCard';
import MealCard from '../components/MealCard';
import Loader from '../components/Loader';

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(false);

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // Category overlay (داخل نفس الصفحة)
  const [selectedCategoryName, setSelectedCategoryName] = useState('Beef');
  const [categoryMeals, setCategoryMeals] = useState([]);
  const [categoryMealsLoading, setCategoryMealsLoading] = useState(false);
  const [categoryMealsError, setCategoryMealsError] = useState(false);



  // Load categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError(false);
      const data = await getCategories();
      console.log('getCategories data:', data);
      setCategories(data);


      // بعد تحميل الفئات، اجلب تلقائياً وجبات الفئة الافتراضية
      try {
        setCategoryMealsLoading(true);
        setCategoryMealsError(false);
        const meals = await getMealsByCategory('Beef');
        setCategoryMeals(meals);
      } catch (e) {
        setCategoryMealsError(true);
        setCategoryMeals([]);
      } finally {
        setCategoryMealsLoading(false);
      }
    } catch (error) {
      setCategoriesError(true);
    } finally {
      setCategoriesLoading(false);
    }
  };

  // Debounced Search Logic
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const results = await searchMealsByName(searchQuery);
        setSearchResults(results);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setSearchLoading(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleCategoryPress = async (categoryName) => {
    setSelectedCategoryName(categoryName);
    setCategoryMealsLoading(true);
    setCategoryMealsError(false);

    // مهم: حافظ على القيم السابقة إلى أن تكتمل العملية الحالية
    // هذا يمنع أي ومضة/اختفاء للقائمة أثناء تبديل category.
    try {
      const data = await getMealsByCategory(categoryName);
      setCategoryMeals(data);
    } catch (e) {
      setCategoryMealsError(true);
      setCategoryMeals([]);
    } finally {
      setCategoryMealsLoading(false);
    }

  };

  const handleMealPress = (mealId) => {
    navigation.navigate('MealDetail', { mealId });
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.searchWrapper}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClear={() => setSearchQuery('')}
          placeholder="Rechercher une recette par nom..."
        />
      </View>

      <Text style={styles.sectionTitle}>
        {searchQuery ? `Résultats pour "${searchQuery}"` : 'Catégories'}
      </Text>
    </View>
  );


  const horizontalFlatListCommonProps = {
    horizontal: true,
    showsHorizontalScrollIndicator: false,
    alwaysBounceHorizontal: true,
    // بدون padding/bottom اضافي حتى لا يسبب layout push فوق الـ header أثناء البحث
    contentContainerStyle: { paddingBottom: 0 },
  };


  const renderCategoryMealsSection = () => {
    // نضمن أن القسم لا يختفي عند تغيير category.
    // إذا لم يتم اختيار أي category بعد، نُظهر placeholder بسيط.
    if (!selectedCategoryName) {
      return (
        <View style={styles.categoryMealsSection}>
          <Text style={styles.sectionTitleSmall}>plats de catégorie</Text>
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>Choisissez une catégorie pour voir les recettes.</Text>
          </View>
        </View>

      );
    }


    if (categoryMealsLoading) {
      return (
        <View style={styles.categoryMealsSection}>
          <Text style={styles.sectionTitleSmall}>
            plats de catégorie : {selectedCategoryName}
          </Text>
          <Loader message={`Recettes ${selectedCategoryName}...`} />
        </View>
      );
    }

    if (categoryMealsError) {
      return (
        <View style={styles.categoryMealsSection}>
          <Text style={styles.sectionTitleSmall}>
            plats de catégorie : {selectedCategoryName}
          </Text>

          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>Impossible de charger les recettes.</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => handleCategoryPress(selectedCategoryName)}>
              <Text style={styles.retryText}>Réessayer</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.categoryMealsSection}>
        <Text style={styles.sectionTitleSmall}>
          plats de catégorie : {selectedCategoryName}
        </Text>

        {categoryMeals.length === 0 || categoryMealsError ? (
          <View style={styles.centerContainer}>
            <Text style={styles.emptyText}>Aucune recette pour cette catégorie.</Text>
          </View>
        ) : (
          <FlatList
            data={categoryMeals}
            keyExtractor={(item) => item.idMeal}
            renderItem={({ item }) => (
              <MealCard meal={item} onPress={() => handleMealPress(item.idMeal)} />
            )}
            numColumns={2}
            columnWrapperStyle={styles.mealsColumnWrapper}
            contentContainerStyle={styles.mealsListContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    );
  };

  const renderCategoriesList = () => {
    // نعرض دائما الـ header وقسم الوجبات حتى لو ما زالت الكاتيجوري تُحمّل.
    if (categoriesError) {
      return (
        <View>
          {renderHeader()}
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>Impossible de charger les catégories.</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchCategories}>
              <Text style={styles.retryText}>Réessayer</Text>
            </TouchableOpacity>
          </View>
          {renderCategoryMealsSection()}
        </View>
      );
    }

    return (
      <View>
        {renderHeader()}

        {categoriesLoading ? (
          <Loader message="Loading categories..." />
        ) : (
          <View style={styles.categoriesListWrapper}>

            <FlatList
              data={categories}
              keyExtractor={(item) => item.idCategory}
              renderItem={({ item }) => (
                <CategoryCard
                  category={item}
                  isSelected={item.strCategory === selectedCategoryName}
                  onPress={() => handleCategoryPress(item.strCategory)}
                />
              )}
              {...horizontalFlatListCommonProps}
            />
          </View>
        )}


        {/* مهم: نعرض قسم الوجبات دائمًا حتى لا تختفي عند تغيير category */}
        {renderCategoryMealsSection()}
      </View>
    );
  };

  const renderSearchResults = () => {
    if (searchLoading) {
      return (
        <View style={styles.searchLoadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.searchLoadingText}>Recherche en cours...</Text>
        </View>
      );
    }

    if (searchResults.length === 0) {
      return (
        <View>
          {renderHeader()}
          <FlatList
            data={[]}
            renderItem={null}
            ListEmptyComponent={
              <View style={styles.centerContainer}>
                <Text style={styles.emptyText}>Aucune recette trouvée.</Text>
              </View>
            }
            contentContainerStyle={styles.listContent}
          />
        </View>
      );
    }

    return (
      <View>
        {renderHeader()}
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.idMeal}
          renderItem={({ item }) => (
            <MealCard meal={item} onPress={() => handleMealPress(item.idMeal)} />
          )}
          {...horizontalFlatListCommonProps}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        <View style={styles.content}>
          {searchQuery.trim() !== '' ? renderSearchResults() : renderCategoriesList()}
        </View>
      </View>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  content: {
    flex: 1,
  },
  headerContainer: {
    paddingTop: 0,
    paddingBottom: 0,
    // مهم: لا تضع height:0 لأنه يجعل الهيدر يتراكب/يتصرف بشكل غير صحيح
    height: 'auto',
  },

  welcomeText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  appTitle: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 4,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
    marginTop: 6,
    lineHeight: 22,
  },
  searchWrapper: {
    marginVertical: SPACING.lg,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
  horizontalListContent: {
    paddingBottom: SPACING.xl,
  },
  row: {
    justifyContent: 'space-between',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  searchLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  searchLoadingText: {
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    fontSize: 15,
  },
  errorText: {
    color: COLORS.primary,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
  },

  sectionTitleSmall: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },

  categoriesListWrapper: {
    // تأكد أن قسم categories لا يزحف/لا يتراكب مع header والـ Search
    height: 180,
    marginBottom: SPACING.lg,
    zIndex: 0,
  },



  categoryMealsSection: {
    paddingBottom: SPACING.xl,
  },

  mealsColumnWrapper: {
    justifyContent: 'space-between',
  },

  mealsListContent: {
    paddingBottom: SPACING.xl,
  },
});

