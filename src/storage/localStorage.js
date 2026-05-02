import AsyncStorage from "@react-native-async-storage/async-storage";

export const saveJson = async (key, value) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const readJson = async (key, fallback = null) => {
  const rawValue = await AsyncStorage.getItem(key);
  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue);
  } catch (_error) {
    return fallback;
  }
};

export const removeValue = async (key) => {
  await AsyncStorage.removeItem(key);
};
