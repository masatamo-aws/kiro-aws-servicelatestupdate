/**
 * Utility functions for AWS Service Latest Update
 */

// Date formatting utilities
const DateUtils = {
    /**
     * Format date to Japanese format
     * @param {Date|string} date - Date to format
     * @returns {string} Formatted date string
     */
    formatDate(date) {
        const d = new Date(date);
        if (isNaN(d.getTime())) return '日付不明';
        
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        
        return `${year}年${month}月${day}日`;
    },

    /**
     * Format date to relative time (e.g., "2日前")
     * @param {Date|string} date - Date to format
     * @returns {string} Relative time string
     */
    formatRelativeTime(date) {
        const d = new Date(date);
        if (isNaN(d.getTime())) return '日付不明';
        
        const now = new Date();
        const diffMs = now - d;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return '今日';
        if (diffDays === 1) return '昨日';
        if (diffDays < 7) return `${diffDays}日前`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)}週間前`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)}ヶ月前`;
        
        return `${Math.floor(diffDays / 365)}年前`;
    },

    /**
     * Get year from date
     * @param {Date|string} date - Date to extract year from
     * @returns {number} Year
     */
    getYear(date) {
        const d = new Date(date);
        return isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
    },

    /**
     * Check if date is valid
     * @param {Date|string} date - Date to validate
     * @returns {boolean} True if valid
     */
    isValidDate(date) {
        const d = new Date(date);
        return !isNaN(d.getTime());
    }
};

// Text processing utilities
const TextUtils = {
    /**
     * Truncate text to specified length
     * @param {string} text - Text to truncate
     * @param {number} maxLength - Maximum length
     * @returns {string} Truncated text
     */
    truncate(text, maxLength = 100) {
        if (!text || text.length <= maxLength) return text || '';
        return text.substring(0, maxLength).trim() + '...';
    },

    /**
     * Clean and normalize text
     * @param {string} text - Text to clean
     * @returns {string} Cleaned text
     */
    cleanText(text) {
        if (!text) return '';
        return text
            .replace(/\s+/g, ' ')
            .replace(/[\r\n]+/g, ' ')
            .trim();
    },

    /**
     * Extract keywords from text
     * @param {string} text - Text to extract keywords from
     * @returns {string[]} Array of keywords
     */
    extractKeywords(text) {
        if (!text) return [];
        
        const stopWords = ['の', 'に', 'は', 'を', 'が', 'で', 'と', 'から', 'まで', 'より', 'AWS', 'Amazon'];
        
        return text
            .toLowerCase()
            .split(/[\s\-_.,!?()[\]{}]+/)
            .filter(word => word.length > 1 && !stopWords.includes(word))
            .slice(0, 10);
    },

    /**
     * Highlight search terms in text
     * @param {string} text - Text to highlight
     * @param {string} searchTerm - Term to highlight
     * @returns {string} Text with highlighted terms
     */
    highlightSearchTerm(text, searchTerm) {
        if (!text || !searchTerm) return text || '';
        
        const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }
};

// URL utilities
const UrlUtils = {
    /**
     * Validate URL
     * @param {string} url - URL to validate
     * @returns {boolean} True if valid URL
     */
    isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    },

    /**
     * Extract domain from URL
     * @param {string} url - URL to extract domain from
     * @returns {string} Domain name
     */
    extractDomain(url) {
        try {
            return new URL(url).hostname;
        } catch {
            return '';
        }
    },

    /**
     * Check if URL is AWS official
     * @param {string} url - URL to check
     * @returns {boolean} True if AWS official URL
     */
    isAWSOfficial(url) {
        if (!url) return false;
        const domain = this.extractDomain(url).toLowerCase();
        return domain.includes('aws.amazon.com') || 
               domain.includes('docs.aws.amazon.com') ||
               domain === 'aws.amazon.com';
    }
};

// Array utilities
const ArrayUtils = {
    /**
     * Remove duplicates from array
     * @param {Array} array - Array to deduplicate
     * @param {string} key - Key to use for deduplication (for objects)
     * @returns {Array} Deduplicated array
     */
    removeDuplicates(array, key = null) {
        if (!Array.isArray(array)) return [];
        
        if (key) {
            const seen = new Set();
            return array.filter(item => {
                const value = item[key];
                if (seen.has(value)) return false;
                seen.add(value);
                return true;
            });
        }
        
        return [...new Set(array)];
    },

    /**
     * Sort array by multiple criteria
     * @param {Array} array - Array to sort
     * @param {Array} criteria - Sort criteria
     * @returns {Array} Sorted array
     */
    multiSort(array, criteria) {
        if (!Array.isArray(array) || !Array.isArray(criteria)) return array;
        
        return array.sort((a, b) => {
            for (const criterion of criteria) {
                const { key, order = 'asc' } = criterion;
                const aVal = a[key];
                const bVal = b[key];
                
                let comparison = 0;
                if (aVal < bVal) comparison = -1;
                else if (aVal > bVal) comparison = 1;
                
                if (comparison !== 0) {
                    return order === 'desc' ? -comparison : comparison;
                }
            }
            return 0;
        });
    },

    /**
     * Group array by key
     * @param {Array} array - Array to group
     * @param {string} key - Key to group by
     * @returns {Object} Grouped object
     */
    groupBy(array, key) {
        if (!Array.isArray(array)) return {};
        
        return array.reduce((groups, item) => {
            const value = item[key];
            if (!groups[value]) groups[value] = [];
            groups[value].push(item);
            return groups;
        }, {});
    }
};

// DOM utilities
const DOMUtils = {
    /**
     * Create element with attributes and content
     * @param {string} tag - HTML tag name
     * @param {Object} attributes - Element attributes
     * @param {string|Node} content - Element content
     * @returns {HTMLElement} Created element
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'dataset') {
                Object.entries(value).forEach(([dataKey, dataValue]) => {
                    element.dataset[dataKey] = dataValue;
                });
            } else {
                element.setAttribute(key, value);
            }
        });
        
        if (typeof content === 'string') {
            element.innerHTML = content;
        } else if (content instanceof Node) {
            element.appendChild(content);
        }
        
        return element;
    },

    /**
     * Show element with animation
     * @param {HTMLElement} element - Element to show
     * @param {string} display - Display style
     */
    show(element, display = 'block') {
        if (!element) return;
        element.style.display = display;
        element.style.opacity = '0';
        element.offsetHeight; // Force reflow
        element.style.transition = 'opacity 0.3s ease';
        element.style.opacity = '1';
    },

    /**
     * Hide element with animation
     * @param {HTMLElement} element - Element to hide
     */
    hide(element) {
        if (!element) return;
        element.style.transition = 'opacity 0.3s ease';
        element.style.opacity = '0';
        setTimeout(() => {
            element.style.display = 'none';
        }, 300);
    },

    /**
     * Scroll to element smoothly
     * @param {HTMLElement} element - Element to scroll to
     * @param {number} offset - Offset from top
     */
    scrollToElement(element, offset = 0) {
        if (!element) return;
        const top = element.offsetTop - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    }
};

// Debounce utility
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle utility
const throttle = (func, limit) => {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// Error handling utility
const ErrorHandler = {
    /**
     * Log error with context
     * @param {Error} error - Error to log
     * @param {string} context - Error context
     */
    logError(error, context = '') {
        console.error(`[AWS Service Update] ${context}:`, error);
    },

    /**
     * Create user-friendly error message
     * @param {Error} error - Error object
     * @returns {string} User-friendly message
     */
    getUserMessage(error) {
        if (error.name === 'NetworkError' || error.message.includes('fetch')) {
            return 'ネットワーク接続を確認してください。';
        }
        if (error.name === 'TypeError') {
            return 'データの処理中にエラーが発生しました。';
        }
        return 'エラーが発生しました。しばらく時間をおいて再試行してください。';
    }
};

// Export utilities for use in other modules
window.Utils = {
    DateUtils,
    TextUtils,
    UrlUtils,
    ArrayUtils,
    DOMUtils,
    debounce,
    throttle,
    ErrorHandler
};