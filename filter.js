/**
 * Filter functionality for AWS Service Latest Update
 */

class FilterManager {
    constructor() {
        this.elements = this.initializeElements();
        this.currentFilters = this.getDefaultFilters();
        
        this.initializeEventListeners();
        this.loadFilterState();
    }

    /**
     * Initialize DOM elements
     * @returns {Object} Object containing DOM element references
     */
    initializeElements() {
        return {
            categoryCheckboxes: document.querySelectorAll('input[type="checkbox"]'),
            serviceFilter: document.getElementById('serviceFilter'),
            yearFilter: document.getElementById('yearFilter'),
            sortOptions: document.getElementById('sortOptions'),
            clearFiltersBtn: document.getElementById('clearFilters')
        };
    }

    /**
     * Get default filter state
     * @returns {Object} Default filters
     */
    getDefaultFilters() {
        return {
            categories: ['all'],
            service: 'all',
            year: 'all',
            sort: 'date-desc' // Ensure newest first is always default
        };
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Category checkboxes
        this.elements.categoryCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', this.handleCategoryChange.bind(this));
        });

        // Service filter
        this.elements.serviceFilter.addEventListener('change', this.handleServiceChange.bind(this));

        // Year filter
        this.elements.yearFilter.addEventListener('change', this.handleYearChange.bind(this));

        // Sort options
        this.elements.sortOptions.addEventListener('change', this.handleSortChange.bind(this));

        // Clear filters button
        this.elements.clearFiltersBtn.addEventListener('click', this.clearAllFilters.bind(this));
    }

    /**
     * Handle category checkbox changes
     * @param {Event} event - Change event
     */
    handleCategoryChange(event) {
        const checkbox = event.target;
        const value = checkbox.value;
        const isChecked = checkbox.checked;

        if (value === 'all') {
            // Handle "all" checkbox
            if (isChecked) {
                this.currentFilters.categories = ['all'];
                this.uncheckOtherCategories();
            } else {
                this.currentFilters.categories = [];
            }
        } else {
            // Handle specific category checkbox
            if (isChecked) {
                // Uncheck "all" if specific category is selected
                this.uncheckAllCategory();
                
                if (!this.currentFilters.categories.includes(value)) {
                    this.currentFilters.categories.push(value);
                }
                
                // Remove "all" from categories if it exists
                this.currentFilters.categories = this.currentFilters.categories.filter(cat => cat !== 'all');
            } else {
                // Remove category from filters
                this.currentFilters.categories = this.currentFilters.categories.filter(cat => cat !== value);
                
                // If no categories selected, check "all"
                if (this.currentFilters.categories.length === 0) {
                    this.currentFilters.categories = ['all'];
                    this.checkAllCategory();
                }
            }
        }

        this.applyFilters();
    }

    /**
     * Handle service filter change
     * @param {Event} event - Change event
     */
    handleServiceChange(event) {
        this.currentFilters.service = event.target.value;
        this.applyFilters();
    }

    /**
     * Handle year filter change
     * @param {Event} event - Change event
     */
    handleYearChange(event) {
        this.currentFilters.year = event.target.value;
        this.applyFilters();
    }

    /**
     * Handle sort option change
     * @param {Event} event - Change event
     */
    handleSortChange(event) {
        this.currentFilters.sort = event.target.value;
        this.applyFilters();
    }

    /**
     * Uncheck all category checkboxes except "all"
     */
    uncheckOtherCategories() {
        this.elements.categoryCheckboxes.forEach(checkbox => {
            if (checkbox.value !== 'all') {
                checkbox.checked = false;
            }
        });
    }

    /**
     * Uncheck "all" category checkbox
     */
    uncheckAllCategory() {
        const allCheckbox = Array.from(this.elements.categoryCheckboxes)
            .find(cb => cb.value === 'all');
        if (allCheckbox) {
            allCheckbox.checked = false;
        }
    }

    /**
     * Check "all" category checkbox
     */
    checkAllCategory() {
        const allCheckbox = Array.from(this.elements.categoryCheckboxes)
            .find(cb => cb.value === 'all');
        if (allCheckbox) {
            allCheckbox.checked = true;
        }
    }

    /**
     * Apply current filters
     */
    applyFilters() {
        // Save filter state
        this.saveFilterState();

        // Trigger filter event for the main app
        const filterEvent = new CustomEvent('filter', {
            detail: { filters: { ...this.currentFilters } }
        });
        document.dispatchEvent(filterEvent);
    }

    /**
     * Filter updates based on current filters
     * @param {Array} updates - Updates to filter
     * @returns {Array} Filtered updates
     */
    filterUpdates(updates) {
        let filtered = [...updates];

        // Apply category filter
        filtered = this.applyCategoryFilter(filtered);

        // Apply service filter
        filtered = this.applyServiceFilter(filtered);

        // Apply year filter
        filtered = this.applyYearFilter(filtered);

        return filtered;
    }

    /**
     * Apply category filter
     * @param {Array} updates - Updates to filter
     * @returns {Array} Filtered updates
     */
    applyCategoryFilter(updates) {
        if (this.currentFilters.categories.includes('all') || 
            this.currentFilters.categories.length === 0) {
            return updates;
        }

        return updates.filter(update => 
            this.currentFilters.categories.includes(update.category)
        );
    }

    /**
     * Apply service filter
     * @param {Array} updates - Updates to filter
     * @returns {Array} Filtered updates
     */
    applyServiceFilter(updates) {
        if (this.currentFilters.service === 'all') {
            return updates;
        }

        return updates.filter(update => 
            update.service === this.currentFilters.service
        );
    }

    /**
     * Apply year filter
     * @param {Array} updates - Updates to filter
     * @returns {Array} Filtered updates
     */
    applyYearFilter(updates) {
        if (this.currentFilters.year === 'all') {
            return updates;
        }

        // Handle special year ranges
        if (this.currentFilters.year === '2020-before') {
            return updates.filter(update => update.year && update.year <= 2020);
        }

        const targetYear = parseInt(this.currentFilters.year);
        if (isNaN(targetYear)) {
            return updates;
        }

        return updates.filter(update => update.year === targetYear);
    }

    /**
     * Sort updates based on current sort option
     * @param {Array} updates - Updates to sort
     * @returns {Array} Sorted updates
     */
    sortUpdates(updates) {
        const sortOption = this.currentFilters.sort;
        const sorted = [...updates];

        switch (sortOption) {
            case 'date-desc':
            default:
                // Always sort newest first as default
                return sorted.sort((a, b) => {
                    const dateA = new Date(a.date);
                    const dateB = new Date(b.date);
                    
                    // Handle invalid dates
                    if (isNaN(dateA.getTime())) return 1;
                    if (isNaN(dateB.getTime())) return -1;
                    
                    // Sort newest first (descending order)
                    return dateB.getTime() - dateA.getTime();
                });
            
            case 'date-asc':
                return sorted.sort((a, b) => {
                    const dateA = new Date(a.date);
                    const dateB = new Date(b.date);
                    
                    // Handle invalid dates
                    if (isNaN(dateA.getTime())) return 1;
                    if (isNaN(dateB.getTime())) return -1;
                    
                    // Sort oldest first (ascending order)
                    return dateA.getTime() - dateB.getTime();
                });
            
            case 'service-asc':
                return sorted.sort((a, b) => a.service.localeCompare(b.service));
            
            case 'category-asc':
                return sorted.sort((a, b) => {
                    const categoryOrder = ['ga', 'preview', 'feature', 'change', 'blog', 'other'];
                    const aIndex = categoryOrder.indexOf(a.category);
                    const bIndex = categoryOrder.indexOf(b.category);
                    return aIndex - bIndex;
                });
        }
    }

    /**
     * Clear all filters
     */
    clearAllFilters() {
        // Reset to default filters
        this.currentFilters = this.getDefaultFilters();

        // Update UI
        this.updateFilterUI();

        // Apply filters
        this.applyFilters();
    }

    /**
     * Update filter UI to match current filters
     */
    updateFilterUI() {
        // Update category checkboxes
        this.elements.categoryCheckboxes.forEach(checkbox => {
            checkbox.checked = this.currentFilters.categories.includes(checkbox.value);
        });

        // Update service filter
        this.elements.serviceFilter.value = this.currentFilters.service;

        // Update year filter
        this.elements.yearFilter.value = this.currentFilters.year;

        // Update sort options
        this.elements.sortOptions.value = this.currentFilters.sort;
    }

    /**
     * Get active filter count
     * @returns {number} Number of active filters
     */
    getActiveFilterCount() {
        let count = 0;

        // Count category filters (excluding "all")
        if (!this.currentFilters.categories.includes('all') && 
            this.currentFilters.categories.length > 0) {
            count++;
        }

        // Count service filter
        if (this.currentFilters.service !== 'all') {
            count++;
        }

        // Count year filter
        if (this.currentFilters.year !== 'all') {
            count++;
        }

        return count;
    }

    /**
     * Get filter summary
     * @returns {Object} Filter summary
     */
    getFilterSummary() {
        return {
            categories: this.currentFilters.categories,
            service: this.currentFilters.service,
            year: this.currentFilters.year,
            sort: this.currentFilters.sort,
            activeCount: this.getActiveFilterCount(),
            isDefault: this.isDefaultState()
        };
    }

    /**
     * Check if filters are in default state
     * @returns {boolean} True if in default state
     */
    isDefaultState() {
        const defaults = this.getDefaultFilters();
        return JSON.stringify(this.currentFilters) === JSON.stringify(defaults);
    }

    /**
     * Set filters programmatically
     * @param {Object} filters - Filters to set
     */
    setFilters(filters) {
        this.currentFilters = { ...this.getDefaultFilters(), ...filters };
        this.updateFilterUI();
        this.applyFilters();
    }

    /**
     * Get current filters
     * @returns {Object} Current filters
     */
    getCurrentFilters() {
        return { ...this.currentFilters };
    }

    /**
     * Save filter state to storage
     */
    saveFilterState() {
        window.AppStorage.saveFilterState(this.currentFilters);
    }

    /**
     * Load filter state from storage
     */
    loadFilterState() {
        const savedState = window.AppStorage.loadFilterState();
        if (savedState) {
            this.currentFilters = { ...this.getDefaultFilters(), ...savedState };
            this.updateFilterUI();
        }
    }

    /**
     * Get filter statistics
     * @param {Array} originalUpdates - Original updates
     * @param {Array} filteredUpdates - Filtered updates
     * @returns {Object} Filter statistics
     */
    getFilterStats(originalUpdates, filteredUpdates) {
        const stats = {
            original: originalUpdates.length,
            filtered: filteredUpdates.length,
            removed: originalUpdates.length - filteredUpdates.length,
            filterRatio: originalUpdates.length > 0 ? 
                filteredUpdates.length / originalUpdates.length : 0,
            activeFilters: this.getActiveFilterCount()
        };

        // Category breakdown
        stats.categories = {};
        filteredUpdates.forEach(update => {
            stats.categories[update.category] = (stats.categories[update.category] || 0) + 1;
        });

        // Service breakdown
        stats.services = {};
        filteredUpdates.forEach(update => {
            stats.services[update.service] = (stats.services[update.service] || 0) + 1;
        });

        return stats;
    }

    /**
     * Export filter configuration
     * @returns {Object} Filter configuration
     */
    exportConfig() {
        return {
            currentFilters: this.currentFilters,
            defaultFilters: this.getDefaultFilters()
        };
    }

    /**
     * Import filter configuration
     * @param {Object} config - Filter configuration
     */
    importConfig(config) {
        if (config.currentFilters) {
            this.setFilters(config.currentFilters);
        }
    }

    /**
     * Reset filters to default
     */
    resetToDefault() {
        this.clearAllFilters();
    }

    /**
     * Toggle filter panel visibility (for mobile)
     */
    toggleFilterPanel() {
        const filterPanel = document.querySelector('.filter-panel');
        if (filterPanel) {
            filterPanel.classList.toggle('filter-panel--mobile-visible');
        }
    }
}

// Create global filter manager instance
window.FilterManager = new FilterManager();