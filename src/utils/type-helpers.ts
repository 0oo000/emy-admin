/**
 * 类型安全的parseInt包装函数
 * 处理string | number类型
 */
export function safeParseInt(value: string | number | any, defaultValue: number = 0): number {
  if (typeof value === 'number') {
    return Math.floor(value);
  }
  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * 类型安全的parseFloat包装函数
 * 处理string | number类型
 */
export function safeParseFloat(value: string | number | any, defaultValue: number = 0): number {
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  return defaultValue;
}

/**
 * 安全获取对象属性
 */
export function safeGet<T = any>(obj: any, key: string, defaultValue?: T): T {
  if (!obj || typeof obj !== 'object') {
    return defaultValue as T;
  }
  return obj[key] !== undefined ? obj[key] : defaultValue;
}

/**
 * 将Knex查询结果转换为数字
 * Knex的count()可能返回string或number
 */
export function toNumber(value: any): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

/**
 * 安全地从查询结果中获取第一个元素
 */
export function firstOrDefault<T = any>(arr: any, defaultValue: T = {} as T): T {
  if (Array.isArray(arr) && arr.length > 0) {
    return arr[0] as T;
  }
  return defaultValue;
}

