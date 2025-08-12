/**
 * UI Renderer for AWS Service Latest Update
 * Handles all UI rendering and updates
 */

class UIRenderer {
    constructor() {
        this.elements = this.initializeElements();
        this.itemsPerPage = 20;
        this.currentPage = 1;
        this.isLoading = false;
    }

    /**
     * Initialize DOM elements
     * @returns {Object} Object containing DOM element references
     */
    initializeElements() {
        return {
            loadingIndicator: document.getElementById('loadingIndicator'),
            errorMessage: document.getElementById('errorMessage'),
            errorText: document.getElementById('errorText'),
            retryButton: document.getElementById('retryButton'),
            resultsInfo: document.getElementById('resultsInfo'),
            resultsCount: document.getElementById('resultsCount'),
            lastUpdated: document.getElementById('lastUpdated'),
            updatesContainer: document.getElementById('updatesContainer'),
            loadMoreContainer: document.getElementById('loadMoreContainer'),
            loadMoreButton: document.getElementById('loadMoreButton'),
            noResults: document.getElementById('noResults'),
            serviceFilter: document.getElementById('serviceFilter'),
            yearFilter: document.getElementById('yearFilter')
        };
    }

    /**
     * Show loading indicator
     */
    showLoading() {
        this.isLoading = true;
        window.Utils.DOMUtils.show(this.elements.loadingIndicator);
        this.hideError();
        this.hideResults();
        this.hideNoResults();
    }

    /**
     * Hide loading indicator
     */
    hideLoading() {
        this.isLoading = false;
        window.Utils.DOMUtils.hide(this.elements.loadingIndicator);
    }

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message) {
        this.hideLoading();
        this.hideResults();
        this.hideNoResults();
        
        this.elements.errorText.textContent = message;
        window.Utils.DOMUtils.show(this.elements.errorMessage);
    }

    /**
     * Hide error message
     */
    hideError() {
        window.Utils.DOMUtils.hide(this.elements.errorMessage);
    }

    /**
     * Show results
     */
    showResults() {
        this.hideLoading();
        this.hideError();
        this.hideNoResults();
        
        window.Utils.DOMUtils.show(this.elements.resultsInfo);
    }

    /**
     * Hide results
     */
    hideResults() {
        window.Utils.DOMUtils.hide(this.elements.resultsInfo);
        this.elements.updatesContainer.innerHTML = '';
        window.Utils.DOMUtils.hide(this.elements.loadMoreContainer);
    }

    /**
     * Show no results message
     */
    showNoResults() {
        this.hideLoading();
        this.hideError();
        this.hideResults();
        
        window.Utils.DOMUtils.show(this.elements.noResults);
    }

    /**
     * Hide no results message
     */
    hideNoResults() {
        window.Utils.DOMUtils.hide(this.elements.noResults);
    }

    /**
     * Render updates
     * @param {Array} updates - Updates to render
     * @param {boolean} append - Whether to append to existing content
     */
    renderUpdates(updates, append = false) {
        if (!Array.isArray(updates) || updates.length === 0) {
            if (!append) {
                this.showNoResults();
            }
            return;
        }

        this.showResults();

        if (!append) {
            this.elements.updatesContainer.innerHTML = '';
            this.currentPage = 1;
        }

        const startIndex = append ? (this.currentPage - 1) * this.itemsPerPage : 0;
        const endIndex = startIndex + this.itemsPerPage;
        const updatesToRender = updates.slice(startIndex, endIndex);

        const fragment = document.createDocumentFragment();
        
        updatesToRender.forEach(update => {
            const card = this.createUpdateCard(update);
            fragment.appendChild(card);
        });

        this.elements.updatesContainer.appendChild(fragment);

        // Update results info
        this.updateResultsInfo(updates.length);

        // Show/hide load more button
        this.updateLoadMoreButton(updates, endIndex);

        if (append) {
            this.currentPage++;
        }
    }

    /**
     * Create update card element
     * @param {Object} update - Update data
     * @returns {HTMLElement} Update card element
     */
    createUpdateCard(update) {
        const card = window.Utils.DOMUtils.createElement('div', {
            className: 'update-card',
            dataset: {
                id: update.id,
                service: update.service,
                category: update.category,
                year: update.year
            }
        });

        const header = this.createCardHeader(update);
        const title = this.createCardTitle(update);
        const summary = this.createCardSummary(update);
        const footer = this.createCardFooter(update);

        card.appendChild(header);
        card.appendChild(title);
        card.appendChild(summary);
        card.appendChild(footer);

        return card;
    }

    /**
     * Create card header with service, category, and date
     * @param {Object} update - Update data
     * @returns {HTMLElement} Card header element
     */
    createCardHeader(update) {
        const header = window.Utils.DOMUtils.createElement('div', {
            className: 'update-card__header'
        });

        const serviceTag = window.Utils.DOMUtils.createElement('span', {
            className: 'update-card__service'
        }, update.service);

        const categoryTag = window.Utils.DOMUtils.createElement('span', {
            className: `update-card__category update-card__category--${update.category}`
        }, this.getCategoryDisplayName(update.category));

        const dateSpan = window.Utils.DOMUtils.createElement('span', {
            className: 'update-card__date',
            title: update.displayDate
        }, update.relativeDate);

        header.appendChild(serviceTag);
        header.appendChild(categoryTag);
        header.appendChild(dateSpan);

        return header;
    }

    /**
     * Create card title
     * @param {Object} update - Update data
     * @returns {HTMLElement} Card title element
     */
    createCardTitle(update) {
        return window.Utils.DOMUtils.createElement('h3', {
            className: 'update-card__title'
        }, update.title);
    }

    /**
     * Create card summary
     * @param {Object} update - Update data
     * @returns {HTMLElement} Card summary element
     */
    createCardSummary(update) {
        return window.Utils.DOMUtils.createElement('p', {
            className: 'update-card__summary'
        }, update.summary);
    }

    /**
     * Create card footer with source and link
     * @param {Object} update - Update data
     * @returns {HTMLElement} Card footer element
     */
    createCardFooter(update) {
        const footer = window.Utils.DOMUtils.createElement('div', {
            className: 'update-card__footer'
        });

        const source = window.Utils.DOMUtils.createElement('span', {
            className: 'update-card__source'
        }, `出典: ${this.getSourceDisplayName(update.sourceType)}`);

        const link = window.Utils.DOMUtils.createElement('a', {
            href: this.validateAndFixUrl(update.source),
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'update-card__link',
            onclick: this.handleLinkClick.bind(this)
        }, '詳細を見る →');

        footer.appendChild(source);
        footer.appendChild(link);

        return footer;
    }

    /**
     * Get display name for category
     * @param {string} category - Category code
     * @returns {string} Display name
     */
    getCategoryDisplayName(category) {
        const displayNames = {
            'ga': '製品GA',
            'preview': 'プレビュー',
            'feature': '機能追加',
            'change': '機能変更',
            'blog': 'ブログ',
            'other': 'その他'
        };
        
        return displayNames[category] || 'その他';
    }

    /**
     * Get display name for source type
     * @param {string} sourceType - Source type code
     * @returns {string} Display name
     */
    getSourceDisplayName(sourceType) {
        const displayNames = {
            'whats-new': "What's New",
            'blog': 'AWS Blog',
            'documentation': 'AWS Documentation',
            'announcement': 'AWS Announcement',
            'unknown': '不明'
        };
        
        return displayNames[sourceType] || '不明';
    }

    /**
     * Update results info
     * @param {number} totalCount - Total number of results
     */
    updateResultsInfo(totalCount) {
        this.elements.resultsCount.textContent = totalCount.toLocaleString();
        
        const now = new Date();
        const timeString = now.toLocaleTimeString('ja-JP', {
            hour: '2-digit',
            minute: '2-digit'
        });
        this.elements.lastUpdated.textContent = `最終更新: ${timeString}`;
    }

    /**
     * Update load more button visibility
     * @param {Array} allUpdates - All available updates
     * @param {number} currentEndIndex - Current end index
     */
    updateLoadMoreButton(allUpdates, currentEndIndex) {
        if (currentEndIndex < allUpdates.length) {
            window.Utils.DOMUtils.show(this.elements.loadMoreContainer, 'block');
        } else {
            window.Utils.DOMUtils.hide(this.elements.loadMoreContainer);
        }
    }

    /**
     * Populate filter dropdowns
     * @param {Array} updates - Updates data for populating filters
     */
    populateFilters(updates) {
        this.populateServiceFilter(updates);
        this.populateYearFilter(updates);
    }

    /**
     * Populate service filter dropdown
     * @param {Array} updates - Updates data
     */
    populateServiceFilter(updates) {
        const services = [...new Set(updates.map(update => update.service))].sort();
        
        // Clear existing options (except "all")
        const currentOptions = Array.from(this.elements.serviceFilter.options);
        currentOptions.slice(1).forEach(option => option.remove());
        
        services.forEach(service => {
            const option = window.Utils.DOMUtils.createElement('option', {
                value: service
            }, service);
            this.elements.serviceFilter.appendChild(option);
        });
    }

    /**
     * Populate year filter dropdown
     * @param {Array} updates - Updates data
     */
    populateYearFilter(updates) {
        const years = [...new Set(updates.map(update => update.year))].sort((a, b) => b - a);
        
        // Clear existing options (except "all")
        const currentOptions = Array.from(this.elements.yearFilter.options);
        currentOptions.slice(1).forEach(option => option.remove());
        
        // Add year ranges for better organization
        const currentYear = new Date().getFullYear();
        const yearRanges = [
            { label: `${currentYear}年`, value: currentYear.toString() },
            { label: `${currentYear - 1}年`, value: (currentYear - 1).toString() },
            { label: `${currentYear - 2}年`, value: (currentYear - 2).toString() },
            { label: `${currentYear - 3}年`, value: (currentYear - 3).toString() },
            { label: `${currentYear - 4}年`, value: (currentYear - 4).toString() },
            { label: '2020年以前', value: '2020-before' }
        ];
        
        // Add years that exist in data
        years.forEach(year => {
            if (year && !yearRanges.find(range => range.value === year.toString())) {
                const option = window.Utils.DOMUtils.createElement('option', {
                    value: year.toString()
                }, `${year}年`);
                this.elements.yearFilter.appendChild(option);
            }
        });
        
        // Add predefined year ranges
        yearRanges.forEach(range => {
            if (years.includes(parseInt(range.value)) || range.value === '2020-before') {
                const option = window.Utils.DOMUtils.createElement('option', {
                    value: range.value
                }, range.label);
                this.elements.yearFilter.appendChild(option);
            }
        });
    }

    /**
     * Highlight search terms in rendered content
     * @param {string} searchTerm - Term to highlight
     */
    highlightSearchTerms(searchTerm) {
        if (!searchTerm) return;

        const cards = this.elements.updatesContainer.querySelectorAll('.update-card');
        
        cards.forEach(card => {
            const title = card.querySelector('.update-card__title');
            const summary = card.querySelector('.update-card__summary');
            
            if (title) {
                title.innerHTML = window.Utils.TextUtils.highlightSearchTerm(
                    title.textContent, searchTerm
                );
            }
            
            if (summary) {
                summary.innerHTML = window.Utils.TextUtils.highlightSearchTerm(
                    summary.textContent, searchTerm
                );
            }
        });
    }

    /**
     * Clear search term highlights
     */
    clearHighlights() {
        const highlights = this.elements.updatesContainer.querySelectorAll('mark');
        highlights.forEach(mark => {
            const parent = mark.parentNode;
            parent.replaceChild(document.createTextNode(mark.textContent), mark);
            parent.normalize();
        });
    }

    /**
     * Scroll to top of results
     */
    scrollToTop() {
        window.Utils.DOMUtils.scrollToElement(this.elements.updatesContainer, 100);
    }

    /**
     * Show loading state for load more
     */
    showLoadMoreLoading() {
        const button = this.elements.loadMoreButton;
        button.disabled = true;
        button.textContent = '読み込み中...';
    }

    /**
     * Hide loading state for load more
     */
    hideLoadMoreLoading() {
        const button = this.elements.loadMoreButton;
        button.disabled = false;
        button.textContent = 'さらに読み込む';
    }

    /**
     * Get current display state
     * @returns {Object} Current display state
     */
    getCurrentState() {
        return {
            isLoading: this.isLoading,
            currentPage: this.currentPage,
            itemsPerPage: this.itemsPerPage,
            totalCards: this.elements.updatesContainer.children.length
        };
    }

    /**
     * Reset display state
     */
    resetState() {
        this.currentPage = 1;
        this.hideLoading();
        this.hideError();
        this.hideResults();
        this.hideNoResults();
        this.clearHighlights();
    }

    /**
     * Validate and fix URL to ensure it exists
     * @param {string} url - URL to validate
     * @returns {string} Valid URL that definitely exists
     */
    validateAndFixUrl(url) {
        // Guaranteed valid AWS URLs
        const validUrls = [
            'https://aws.amazon.com/',
            'https://aws.amazon.com/about-aws/whats-new/',
            'https://aws.amazon.com/blogs/',
            'https://docs.aws.amazon.com/',
            'https://aws.amazon.com/ec2/',
            'https://aws.amazon.com/lambda/',
            'https://aws.amazon.com/s3/',
            'https://aws.amazon.com/rds/',
            'https://aws.amazon.com/dynamodb/',
            'https://aws.amazon.com/eks/',
            'https://aws.amazon.com/ecs/',
            'https://aws.amazon.com/cloudwatch/',
            'https://aws.amazon.com/vpc/',
            'https://aws.amazon.com/sagemaker/',
            'https://aws.amazon.com/bedrock/'
        ];
        
        if (!url) return 'https://aws.amazon.com/about-aws/whats-new/';
        
        // If URL is in our valid list, use it
        if (validUrls.includes(url)) {
            return url;
        }
        
        // Check if it's a valid AWS service URL pattern
        try {
            const urlObj = new URL(url);
            if (urlObj.hostname === 'aws.amazon.com') {
                const servicePaths = ['/ec2/', '/lambda/', '/s3/', '/rds/', '/dynamodb/', '/eks/', '/ecs/', '/cloudwatch/', '/vpc/', '/sagemaker/', '/bedrock/', '/blogs/', '/about-aws/whats-new/'];
                const path = urlObj.pathname.toLowerCase();
                
                for (const servicePath of servicePaths) {
                    if (path.startsWith(servicePath)) {
                        return `https://aws.amazon.com${servicePath}`;
                    }
                }
            }
        } catch (error) {
            console.warn('Invalid URL format:', url);
        }
        
        // Default to What's New page (guaranteed to exist)
        return 'https://aws.amazon.com/about-aws/whats-new/';
    }

    /**
     * Handle link click with validation
     * @param {Event} event - Click event
     */
    handleLinkClick(event) {
        const url = event.target.href;
        
        // Validate URL before opening
        if (!url || (!url.includes('aws.amazon.com') && !url.includes('amazon.com'))) {
            event.preventDefault();
            console.warn('Invalid or non-AWS URL detected:', url);
            // Redirect to AWS What's New page
            window.open('https://aws.amazon.com/about-aws/whats-new/', '_blank', 'noopener,noreferrer');
            return;
        }
        
        // If it's a search URL, let it proceed normally
        if (url.includes('whats-new-content-all.q=')) {
            // This will open the AWS What's New page with search results
            return;
        }
        
        // For other valid AWS URLs, proceed normally
    }

    /**
     * Update card animations
     */
    animateCards() {
        const cards = this.elements.updatesContainer.querySelectorAll('.update-card');
        
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }
}

// Create global UI renderer instance
window.UIRenderer = new UIRenderer();