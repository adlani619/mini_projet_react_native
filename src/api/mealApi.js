import axios from 'axios';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

const mealApi = axios.create({
  baseURL: BASE_URL,
});

/**
 * Fetch all meal categories from the API.
 * API Endpoint: /categories.php
 */
export const getCategories = async () => {
  try {
    const response = await mealApi.get('/categories.php');
    return response.data.categories || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

/**
 * Fetch meals filtered by a specific category.
 * API Endpoint: /filter.php?c=CategoryName
 */
export const getMealsByCategory = async (category) => {
  try {
    const response = await mealApi.get(`/filter.php?c=${encodeURIComponent(category)}`);
    return response.data.meals || [];
  } catch (error) {
    console.error(`Error fetching meals for category ${category}:`, error);
    throw error;
  }
};

/**
 * Search meals by name.
 * API Endpoint: /search.php?s=MealName
 */
export const searchMealsByName = async (name) => {
  try {
    const response = await mealApi.get(`/search.php?s=${encodeURIComponent(name)}`);
    return response.data.meals || [];
  } catch (error) {
    console.error(`Error searching meals for name ${name}:`, error);
    throw error;
  }
};

/**
 * Fetch full meal details by its ID.
 * API Endpoint: /lookup.php?i=MealId
 */
export const getMealDetailsById = async (id) => {
  try {
    const response = await mealApi.get(`/lookup.php?i=${id}`);
    return response.data.meals ? response.data.meals[0] : null;
  } catch (error) {
    console.error(`Error fetching meal details for id ${id}:`, error);
    throw error;
  }
};
