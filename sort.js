/**
 * Sort functionality for AWS Service Latest Update
 */

class SortManager {
    constructor() {
        this.currentSortOption = 'date-desc';
        this.sortOptions = this.initializeSortOptions();
    }

    /**
     * Initialize available sort options
     * @returns {Object} Sort options configuration
     */
    initializeSortOptions() {
        return {
            'date-desc': {
                label: '日付（新しい順）',
                compareFn: (a, b) => new Date(b.date) - new Date(a.date),
                icon: '📅↓'
            },
            'date-asc': {
                label: '日付（古い順）',
                compareFn: (a, b) => new Date(a.date) - new Date(b.date),
                icon: '📅↑'
            },
            'service-asc': {
                label: 'サービス名（A-Z）',
                compareFn: (a, b) => a.service.localeCompare(b.service, 'ja'),
                icon: '🔤↑'
            },
            'service-desc': {
                label: 'サービス名（Z-A）',
                compareFn: (a, b) => b.service.localeCompare(a.service, 'ja'),
                icon: '🔤↓'
            },
            'category-asc': {
                label: 'カテゴリ順',
                compareFn: (a, b) => this.compareByCategoryPriority(a, b),
                icon: '📂↑'
            },
            'priority-desc': {
                label: '重要度順',
                compareFn: (a, b) => (b.priority || 0) - (a.priority || 0),
                icon: '⭐↓'
            },
            'title-asc': {
                label: 'タイトル順（A-Z）',
                compareFn: (a, b) => a.title.localeCompare(b.title, 'ja'),
                icon: '📝↑'
            },
            'recent-first': {
                label: '最近の更新優先',
                compareFn: (a, b) => this.compareByRecency(a, b),
                icon: '🆕↓'
            }
        };
    }

    /**
     * Sort updates based on the specified option
     * @param {Array} updates - Updates to sort
     * @param {string} sortOption - Sort option key
     * @returns {Array} Sorted updates
     */
    sortUpdates(updates, sortOption = null) {
        if (!Array.isArray(updates) || updates.length === 0) {
            return updates;
        }

        const option = sortOption || this.currentSortOption;
        const sortConfig = this.sortOptions[option];

        if (!sortConfig) {
            console.warn(`Unknown sort option: ${option}`);
            return updates;
        }

        // Create a copy to avoid mutating the original array
        const sortedUpdates = [...updates];

        try {
            sortedUpdates.sort(sortConfig.compareFn);
            this.currentSortOption = option;
            return sortedUpdates;
        } catch (error) {
            console.error('Error sorting updates:', error);
            return updates;
        }
    }

    /**
     * Compare updates by category priority
     * @param {Object} a - First update
     * @param {Object} b - Second update
     * @returns {number} Comparison result
     */
    compareByCategoryPriority(a, b) {
        const categoryPriority = {
            'ga': 1,
            'preview': 2,
            'feature': 3,
            'change': 4,
            'blog': 5,
            'other': 6
        };

        const aPriority = categoryPriority[a.category] || 999;
        const bPriority = categoryPriority[b.category] || 999;

        if (aPriority !== bPriority) {
            return aPriority - bPriority;
        }

        // If same category, sort by date (newest first)
        return new Date(b.date) - new Date(a.date);
    }

    /**
     * Compare updates by recency with additional factors
     * @param {Object} a - First update
     * @param {Object} b - Second update
     * @returns {number} Comparison result
     */
    compareByRecency(a, b) {
        // First, prioritize recent updates
        if (a.isRecent && !b.isRecent) return -1;
        if (!a.isRecent && b.isRecent) return 1;

        // Then by priority score
        const priorityDiff = (b.priority || 0) - (a.priority || 0);
        if (priorityDiff !== 0) return priorityDiff;

        // Finally by date
        return new Date(b.date) - new Date(a.date);
    }

    /**
     * Multi-level sort with multiple criteria
     * @param {Array} updates - Updates to sort
     * @param {Array} criteria - Array of sort criteria
     * @returns {Array} Sorted updates
     */
    multiSort(updates, criteria) {
        if (!Array.isArray(updates) || !Array.isArray(criteria)) {
            return updates;
        }

        const sortedUpdates = [...updates];

        sortedUpdates.sort((a, b) => {
            for (const criterion of criteria) {
                const { key, order = 'asc', type = 'string' } = criterion;
                
                let aVal = this.getNestedValue(a, key);
                let bVal = this.getNestedValue(b, key);

                // Handle different data types
                if (type === 'date') {
                    aVal = new Date(aVal);
                    bVal = new Date(bVal);
                } else if (type === 'number') {
                    aVal = parseFloat(aVal) || 0;
                    bVal = parseFloat(bVal) || 0;
                }

                let comparison = 0;
                if (aVal < bVal) comparison = -1;
                else if (aVal > bVal) comparison = 1;

                if (comparison !== 0) {
                    return order === 'desc' ? -comparison : comparison;
                }
            }
            return 0;
        });

        return sortedUpdates;
    }

    /**
     * Get nested value from object using dot notation
     * @param {Object} obj - Object to get value from
     * @param {string} path - Dot notation path
     * @returns {*} Value at path
     */
    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => 
            current && current[key] !== undefined ? current[key] : '', obj);
    }

    /**
     * Sort by custom function
     * @param {Array} updates - Updates to sort
     * @param {Function} compareFn - Custom compare function
     * @returns {Array} Sorted updates
     */
    customSort(updates, compareFn) {
        if (!Array.isArray(updates) || typeof compareFn !== 'function') {
            return updates;
        }

        const sortedUpdates = [...updates];
        
        try {
            sortedUpdates.sort(compareFn);
            return sortedUpdates;
        } catch (error) {
            console.error('Error in custom sort:', error);
            return updates;
        }
    }

    /**
     * Reverse the order of updates
     * @param {Array} updates - Updates to reverse
     * @returns {Array} Reversed updates
     */
    reverseSort(updates) {
        return [...updates].reverse();
    }

    /**
     * Shuffle updates randomly
     * @param {Array} updates - Updates to shuffle
     * @returns {Array} Shuffled updates
     */
    shuffleUpdates(updates) {
        const shuffled = [...updates];
        
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        
        return shuffled;
    }

    /**
     * Sort updates by relevance score
     * @param {Array} updates - Updates to sort
     * @param {string} searchTerm - Search term for relevance calculation
     * @returns {Array} Sorted updates by relevance
     */
    sortByRelevance(updates, searchTerm) {
        if (!searchTerm) {
            return this.sortUpdates(updates, 'priority-desc');
        }

        const updatesWithRelevance = updates.map(update => ({
            ...update,
            relevanceScore: this.calculateRelevanceScore(update, searchTerm)
        }));

        return updatesWithRelevance.sort((a, b) => 
            b.relevanceScore - a.relevanceScore
        );
    }

    /**
     * Calculate relevance score for search
     * @param {Object} update - Update to score
     * @param {string} searchTerm - Search term
     * @returns {number} Relevance score
     */
    calculateRelevanceScore(update, searchTerm) {
        let score = 0;
        const term = searchTerm.toLowerCase();

        // Title match (highest weight)
        if (update.title.toLowerCase().includes(term)) {
            score += 10;
            // Exact match bonus
            if (update.title.toLowerCase() === term) score += 5;
        }

        // Service name match
        if (update.service.toLowerCase().includes(term)) {
            score += 8;
        }

        // Summary match
        if (update.summary && update.summary.toLowerCase().includes(term)) {
            score += 5;
        }

        // Keywords match
        if (update.keywords) {
            const keywordMatches = update.keywords.filter(keyword => 
                keyword.toLowerCase().includes(term)
            ).length;
            score += keywordMatches * 3;
        }

        // Category match
        if (update.category.toLowerCase().includes(term)) {
            score += 4;
        }

        // Recency bonus
        if (update.isRecent) {
            score += 2;
        }

        // Priority bonus
        score += (update.priority || 0) * 0.1;

        return score;
    }

    /**
     * Get available sort options
     * @returns {Object} Available sort options
     */
    getAvailableSortOptions() {
        return Object.entries(this.sortOptions).map(([key, config]) => ({
            key,
            label: config.label,
            icon: config.icon
        }));
    }

    /**
     * Get current sort option
     * @returns {string} Current sort option key
     */
    getCurrentSortOption() {
        return this.currentSortOption;
    }

    /**
     * Set current sort option
     * @param {string} sortOption - Sort option key
     */
    setCurrentSortOption(sortOption) {
        if (this.sortOptions[sortOption]) {
            this.currentSortOption = sortOption;
        }
    }

    /**
     * Get sort option details
     * @param {string} sortOption - Sort option key
     * @returns {Object|null} Sort option details
     */
    getSortOptionDetails(sortOption) {
        return this.sortOptions[sortOption] || null;
    }

    /**
     * Check if sort option exists
     * @param {string} sortOption - Sort option key
     * @returns {boolean} True if exists
     */
    hasSortOption(sortOption) {
        return !!this.sortOptions[sortOption];
    }

    /**
     * Add custom sort option
     * @param {string} key - Sort option key
     * @param {Object} config - Sort option configuration
     */
    addSortOption(key, config) {
        if (typeof config.compareFn === 'function') {
            this.sortOptions[key] = {
                label: config.label || key,
                compareFn: config.compareFn,
                icon: config.icon || '🔄'
            };
        }
    }

    /**
     * Remove sort option
     * @param {string} key - Sort option key to remove
     */
    removeSortOption(key) {
        delete this.sortOptions[key];
        
        // Reset to default if current option was removed
        if (this.currentSortOption === key) {
            this.currentSortOption = 'date-desc';
        }
    }

    /**
     * Get sort statistics
     * @param {Array} originalUpdates - Original updates
     * @param {Array} sortedUpdates - Sorted updates
     * @returns {Object} Sort statistics
     */
    getSortStats(originalUpdates, sortedUpdates) {
        return {
            originalCount: originalUpdates.length,
            sortedCount: sortedUpdates.length,
            currentSort: this.currentSortOption,
            sortLabel: this.sortOptions[this.currentSortOption]?.label || 'Unknown',
            isReversed: this.isReversedOrder(originalUpdates, sortedUpdates)
        };
    }

    /**
     * Check if sorted order is reversed from original
     * @param {Array} original - Original updates
     * @param {Array} sorted - Sorted updates
     * @returns {boolean} True if reversed
     */
    isReversedOrder(original, sorted) {
        if (original.length !== sorted.length || original.length === 0) {
            return false;
        }

        // Check if first and last items are swapped
        return original[0].id === sorted[sorted.length - 1].id &&
               original[original.length - 1].id === sorted[0].id;
    }

    /**
     * Export sort configuration
     * @returns {Object} Sort configuration
     */
    exportConfig() {
        return {
            currentSortOption: this.currentSortOption,
            availableOptions: Object.keys(this.sortOptions)
        };
    }

    /**
     * Import sort configuration
     * @param {Object} config - Sort configuration
     */
    importConfig(config) {
        if (config.currentSortOption && this.hasSortOption(config.currentSortOption)) {
            this.currentSortOption = config.currentSortOption;
        }
    }
}

// Create global sort manager instance
window.SortManager = new SortManager();