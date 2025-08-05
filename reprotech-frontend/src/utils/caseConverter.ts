/**
 * Utility functions for converting between camelCase and snake_case
 */

/**
 * Convert camelCase string to snake_case
 */
export function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Convert snake_case string to camelCase
 */
export function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

/**
 * Convert object keys from camelCase to snake_case
 */
export function objectCamelToSnake(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = camelToSnake(key);
    
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      result[snakeKey] = objectCamelToSnake(value);
    } else if (Array.isArray(value)) {
      result[snakeKey] = value.map(item => 
        (item !== null && typeof item === 'object') ? objectCamelToSnake(item) : item
      );
    } else {
      result[snakeKey] = value;
    }
  }
  
  return result;
}

/**
 * Convert object keys from snake_case to camelCase
 */
export function objectSnakeToCamel(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = snakeToCamel(key);
    
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      result[camelKey] = objectSnakeToCamel(value);
    } else if (Array.isArray(value)) {
      result[camelKey] = value.map(item => 
        (item !== null && typeof item === 'object') ? objectSnakeToCamel(item) : item
      );
    } else {
      result[camelKey] = value;
    }
  }
  
  return result;
}
