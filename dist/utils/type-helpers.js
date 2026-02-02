"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.safeParseInt = safeParseInt;
exports.safeParseFloat = safeParseFloat;
exports.safeGet = safeGet;
exports.toNumber = toNumber;
exports.firstOrDefault = firstOrDefault;
function safeParseInt(value, defaultValue = 0) {
    if (typeof value === 'number') {
        return Math.floor(value);
    }
    if (typeof value === 'string') {
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? defaultValue : parsed;
    }
    return defaultValue;
}
function safeParseFloat(value, defaultValue = 0) {
    if (typeof value === 'number') {
        return value;
    }
    if (typeof value === 'string') {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? defaultValue : parsed;
    }
    return defaultValue;
}
function safeGet(obj, key, defaultValue) {
    if (!obj || typeof obj !== 'object') {
        return defaultValue;
    }
    return obj[key] !== undefined ? obj[key] : defaultValue;
}
function toNumber(value) {
    if (value === null || value === undefined)
        return 0;
    if (typeof value === 'number')
        return value;
    if (typeof value === 'string') {
        const num = Number(value);
        return isNaN(num) ? 0 : num;
    }
    return 0;
}
function firstOrDefault(arr, defaultValue = {}) {
    if (Array.isArray(arr) && arr.length > 0) {
        return arr[0];
    }
    return defaultValue;
}
//# sourceMappingURL=type-helpers.js.map