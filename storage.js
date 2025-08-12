/**
 * Local Storage management for AWS Service Latest Update
 */

class StorageManager {
    constructor() {
        this.prefix = 'aws-service-update-';
        this.version = '1.0';
        this.maxCacheAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
    }

    /**
     * Generate storage key with prefix
     * @param {string} key - Base key
     * @returns {string} Prefixed key
     */
    getKey(key) {
        return `${this.prefix}${key}`;
    }

    /**
     * Save data to localStorage
     * @param {string} key - Storage key
     * @param {*} data - Data to store
     * @param {number} ttl - Time to live in milliseconds
     * @returns {boolean} Success status
     */
    save(key, data, ttl = this.maxCacheAge) {
        try {
            const item = {
                data,
                timestamp: Date.now(),
                ttl,
                version: this.version
            };
            
            localStorage.setItem(this.getKey(key), JSON.stringify(item));
            return true;
        } catch (error) {
            console.warn('Failed to save to localStorage:', error);
            return false;
        }
    }

    /**
     * Load data from localStorage
     * @param {string} key - Storage key
     * @returns {*} Stored data or null
     */
    load(key) {
        try {
            const item = localStorage.getItem(this.getKey(key));
            if (!item) return null;

            const parsed = JSON.parse(item);
            
            // Check version compatibility
            if (parsed.version !== this.version) {
                this.remove(key);
                return null;
            }

            // Check if data has expired
            if (this.isExpired(parsed)) {
                this.remove(key);
                return null;
            }

            return parsed.data;
        } catch (error) {
            console.warn('Failed to load from localStorage:', error);
            this.remove(key);
            return null;
        }
    }

    /**
     * Check if stored item has expired
     * @param {Object} item - Stored item
     * @returns {boolean} True if expired
     */
    isExpired(item) {
        if (!item.timestamp || !item.ttl) return true;
        return Date.now() - item.timestamp > item.ttl;
    }

    /**
     * Remove item from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} Success status
     */
    remove(key) {
        try {
            localStorage.removeItem(this.getKey(key));
            return true;
        } catch (error) {
            console.warn('Failed to remove from localStorage:', error);
            return false;
        }
    }

    /**
     * Clear all app data from localStorage
     * @returns {boolean} Success status
     */
    clear() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.warn('Failed to clear localStorage:', error);
            return false;
        }
    }

    /**
     * Get storage usage information
     * @returns {Object} Storage usage stats
     */
    getUsageInfo() {
        try {
            let totalSize = 0;
            let appSize = 0;
            let itemCount = 0;

            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    const size = localStorage[key].length;
                    totalSize += size;
                    
                    if (key.startsWith(this.prefix)) {
                        appSize += size;
                        itemCount++;
                    }
                }
            }

            return {
                totalSize: totalSize,
                appSize: appSize,
                itemCount: itemCount,
                available: 5 * 1024 * 1024 - totalSize // Assume 5MB limit
            };
        } catch (error) {
            console.warn('Failed to get storage usage:', error);
            return null;
        }
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} True if available
     */
    isAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch {
            return false;
        }
    }
}

// Specific storage methods for the app
class AppStorage extends StorageManager {
    constructor() {
        super();
        this.keys = {
            UPDATES_DATA: 'updates-data',
            SEARCH_HISTORY: 'search-history',
            USER_PREFERENCES: 'user-preferences',
            FILTER_STATE: 'filter-state',
            LAST_FETCH: 'last-fetch'
        };
    }

    /**
     * Save AWS updates data
     * @param {Array} updates - Updates array
     * @returns {boolean} Success status
     */
    saveUpdates(updates) {
        return this.save(this.keys.UPDATES_DATA, updates);
    }

    /**
     * Load AWS updates data
     * @returns {Array|null} Updates array or null
     */
    loadUpdates() {
        return this.load(this.keys.UPDATES_DATA);
    }

    /**
     * Save search history
     * @param {Array} history - Search history array
     * @returns {boolean} Success status
     */
    saveSearchHistory(history) {
        const maxHistory = 50;
        const trimmedHistory = history.slice(0, maxHistory);
        return this.save(this.keys.SEARCH_HISTORY, trimmedHistory, 30 * 24 * 60 * 60 * 1000); // 30 days
    }

    /**
     * Load search history
     * @returns {Array} Search history array
     */
    loadSearchHistory() {
        return this.load(this.keys.SEARCH_HISTORY) || [];
    }

    /**
     * Add search term to history
     * @param {string} term - Search term
     */
    addSearchTerm(term) {
        if (!term || term.trim().length < 2) return;
        
        const history = this.loadSearchHistory();
        const trimmedTerm = term.trim().toLowerCase();
        
        // Remove existing occurrence
        const filtered = history.filter(item => item.term !== trimmedTerm);
        
        // Add to beginning
        filtered.unshift({
            term: trimmedTerm,
            timestamp: Date.now()
        });
        
        this.saveSearchHistory(filtered);
    }

    /**
     * Save user preferences
     * @param {Object} preferences - User preferences
     * @returns {boolean} Success status
     */
    savePreferences(preferences) {
        return this.save(this.keys.USER_PREFERENCES, preferences, 365 * 24 * 60 * 60 * 1000); // 1 year
    }

    /**
     * Load user preferences
     * @returns {Object} User preferences
     */
    loadPreferences() {
        return this.load(this.keys.USER_PREFERENCES) || {
            theme: 'light',
            itemsPerPage: 20,
            defaultSort: 'date-desc',
            autoRefresh: true,
            showRelativeTime: true
        };
    }

    /**
     * Update specific preference
     * @param {string} key - Preference key
     * @param {*} value - Preference value
     */
    updatePreference(key, value) {
        const preferences = this.loadPreferences();
        preferences[key] = value;
        this.savePreferences(preferences);
    }

    /**
     * Save filter state
     * @param {Object} filterState - Current filter state
     * @returns {boolean} Success status
     */
    saveFilterState(filterState) {
        return this.save(this.keys.FILTER_STATE, filterState, 7 * 24 * 60 * 60 * 1000); // 7 days
    }

    /**
     * Load filter state
     * @returns {Object|null} Filter state or null
     */
    loadFilterState() {
        return this.load(this.keys.FILTER_STATE);
    }

    /**
     * Save last fetch timestamp
     * @param {number} timestamp - Fetch timestamp
     * @returns {boolean} Success status
     */
    saveLastFetch(timestamp = Date.now()) {
        return this.save(this.keys.LAST_FETCH, timestamp);
    }

    /**
     * Load last fetch timestamp
     * @returns {number|null} Last fetch timestamp or null
     */
    loadLastFetch() {
        return this.load(this.keys.LAST_FETCH);
    }

    /**
     * Check if data needs refresh
     * @param {number} maxAge - Maximum age in milliseconds
     * @returns {boolean} True if refresh needed
     */
    needsRefresh(maxAge = this.maxCacheAge) {
        const lastFetch = this.loadLastFetch();
        if (!lastFetch) return true;
        
        return Date.now() - lastFetch > maxAge;
    }

    /**
     * Get cache status information
     * @returns {Object} Cache status
     */
    getCacheStatus() {
        const lastFetch = this.loadLastFetch();
        const updates = this.loadUpdates();
        const usageInfo = this.getUsageInfo();
        
        return {
            hasCache: !!updates,
            lastFetch: lastFetch,
            updateCount: updates ? updates.length : 0,
            needsRefresh: this.needsRefresh(),
            storage: usageInfo
        };
    }

    /**
     * Export all app data
     * @returns {Object} Exported data
     */
    exportData() {
        return {
            updates: this.loadUpdates(),
            searchHistory: this.loadSearchHistory(),
            preferences: this.loadPreferences(),
            filterState: this.loadFilterState(),
            lastFetch: this.loadLastFetch(),
            exportDate: Date.now(),
            version: this.version
        };
    }

    /**
     * Import app data
     * @param {Object} data - Data to import
     * @returns {boolean} Success status
     */
    importData(data) {
        try {
            if (data.version !== this.version) {
                console.warn('Version mismatch during import');
            }

            if (data.updates) this.saveUpdates(data.updates);
            if (data.searchHistory) this.saveSearchHistory(data.searchHistory);
            if (data.preferences) this.savePreferences(data.preferences);
            if (data.filterState) this.saveFilterState(data.filterState);
            if (data.lastFetch) this.saveLastFetch(data.lastFetch);

            return true;
        } catch (error) {
            console.error('Failed to import data:', error);
            return false;
        }
    }
}

// Create global storage instance
window.AppStorage = new AppStorage();