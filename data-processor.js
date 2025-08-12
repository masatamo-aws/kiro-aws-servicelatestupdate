/**
 * Data processor for AWS Service Latest Update
 * Processes and normalizes data from various sources
 */

class DataProcessor {
    constructor() {
        this.serviceMapping = this.initializeServiceMapping();
        this.categoryMapping = this.initializeCategoryMapping();
    }

    /**
     * Initialize service name mapping for normalization
     * @returns {Object} Service mapping object
     */
    initializeServiceMapping() {
        return {
            // Common service name variations
            'ec2': 'Amazon EC2',
            'amazon ec2': 'Amazon EC2',
            'elastic compute cloud': 'Amazon EC2',
            's3': 'Amazon S3',
            'amazon s3': 'Amazon S3',
            'simple storage service': 'Amazon S3',
            'lambda': 'AWS Lambda',
            'aws lambda': 'AWS Lambda',
            'rds': 'Amazon RDS',
            'amazon rds': 'Amazon RDS',
            'relational database service': 'Amazon RDS',
            'cloudwatch': 'Amazon CloudWatch',
            'amazon cloudwatch': 'Amazon CloudWatch',
            'dynamodb': 'Amazon DynamoDB',
            'amazon dynamodb': 'Amazon DynamoDB',
            'eks': 'Amazon EKS',
            'amazon eks': 'Amazon EKS',
            'elastic kubernetes service': 'Amazon EKS',
            'vpc': 'Amazon VPC',
            'amazon vpc': 'Amazon VPC',
            'virtual private cloud': 'Amazon VPC',
            'cloudfront': 'Amazon CloudFront',
            'amazon cloudfront': 'Amazon CloudFront',
            'api gateway': 'Amazon API Gateway',
            'amazon api gateway': 'Amazon API Gateway',
            'sqs': 'Amazon SQS',
            'amazon sqs': 'Amazon SQS',
            'simple queue service': 'Amazon SQS',
            'sns': 'Amazon SNS',
            'amazon sns': 'Amazon SNS',
            'simple notification service': 'Amazon SNS'
        };
    }

    /**
     * Initialize category mapping for normalization
     * @returns {Object} Category mapping object
     */
    initializeCategoryMapping() {
        return {
            'general availability': 'ga',
            'generally available': 'ga',
            'ga': 'ga',
            'now available': 'ga',
            'preview': 'preview',
            'public preview': 'preview',
            'private preview': 'preview',
            'beta': 'preview',
            'new feature': 'feature',
            'feature': 'feature',
            'enhancement': 'feature',
            'improvement': 'feature',
            'update': 'change',
            'updated': 'change',
            'change': 'change',
            'modification': 'change',
            'blog': 'blog',
            'blog post': 'blog',
            'article': 'blog',
            'announcement': 'other',
            'deprecation': 'change',
            'retirement': 'change'
        };
    }

    /**
     * Process raw updates data
     * @param {Array} rawUpdates - Raw updates from data fetcher
     * @returns {Array} Processed and normalized updates
     */
    processUpdates(rawUpdates) {
        if (!Array.isArray(rawUpdates)) {
            console.warn('Invalid updates data provided to processor');
            return [];
        }

        console.log(`Processing ${rawUpdates.length} raw updates...`);

        const processedUpdates = rawUpdates
            .map(update => this.processUpdate(update))
            .filter(update => update !== null)
            .map(update => this.enrichUpdate(update));

        // Remove duplicates
        const deduplicatedUpdates = this.removeDuplicates(processedUpdates);

        // Sort by date (newest first)
        const sortedUpdates = this.sortUpdatesByDate(deduplicatedUpdates);

        console.log(`Processed ${sortedUpdates.length} updates after deduplication`);

        return sortedUpdates;
    }

    /**
     * Process individual update
     * @param {Object} rawUpdate - Raw update object
     * @returns {Object|null} Processed update or null if invalid
     */
    processUpdate(rawUpdate) {
        try {
            // Validate required fields
            if (!this.validateUpdate(rawUpdate)) {
                return null;
            }

            const processed = {
                id: this.generateId(rawUpdate),
                service: this.normalizeServiceName(rawUpdate.service),
                category: this.normalizeCategory(rawUpdate.category),
                title: this.cleanText(rawUpdate.title),
                summary: this.generateSummary(rawUpdate),
                date: this.normalizeDate(rawUpdate.date),
                source: this.validateUrl(rawUpdate.source),
                sourceType: this.normalizeSourceType(rawUpdate.sourceType),
                keywords: this.extractKeywords(rawUpdate),
                processed: true,
                processedAt: new Date().toISOString()
            };

            return processed;
        } catch (error) {
            console.warn('Failed to process update:', error, rawUpdate);
            return null;
        }
    }

    /**
     * Validate update object
     * @param {Object} update - Update to validate
     * @returns {boolean} True if valid
     */
    validateUpdate(update) {
        const required = ['service', 'title', 'date'];
        
        for (const field of required) {
            if (!update[field] || (typeof update[field] === 'string' && update[field].trim() === '')) {
                console.warn(`Missing required field: ${field}`, update);
                return false;
            }
        }

        return true;
    }

    /**
     * Generate unique ID for update
     * @param {Object} update - Update object
     * @returns {string} Generated ID
     */
    generateId(update) {
        if (update.id) return update.id;
        
        const content = `${update.service}-${update.title}-${update.date}`;
        return this.hashString(content);
    }

    /**
     * Simple hash function for generating IDs
     * @param {string} str - String to hash
     * @returns {string} Hash string
     */
    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * Normalize service name
     * @param {string} serviceName - Raw service name
     * @returns {string} Normalized service name
     */
    normalizeServiceName(serviceName) {
        if (!serviceName) return 'Unknown Service';
        
        const cleaned = serviceName.trim().toLowerCase();
        return this.serviceMapping[cleaned] || this.capitalizeServiceName(serviceName);
    }

    /**
     * Capitalize service name properly
     * @param {string} serviceName - Service name to capitalize
     * @returns {string} Capitalized service name
     */
    capitalizeServiceName(serviceName) {
        return serviceName
            .split(' ')
            .map(word => {
                if (word.toLowerCase() === 'aws') return 'AWS';
                if (word.toLowerCase() === 'amazon') return 'Amazon';
                return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
            })
            .join(' ');
    }

    /**
     * Normalize category
     * @param {string} category - Raw category
     * @returns {string} Normalized category
     */
    normalizeCategory(category) {
        if (!category) return 'other';
        
        const cleaned = category.trim().toLowerCase();
        return this.categoryMapping[cleaned] || 'other';
    }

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
            .replace(/[^\w\s\-.,!?()[\]{}:;]/g, '')
            .trim();
    }

    /**
     * Generate or clean summary
     * @param {Object} update - Update object
     * @returns {string} Generated summary
     */
    generateSummary(update) {
        if (update.summary) {
            const cleaned = this.cleanText(update.summary);
            return cleaned.length > 200 ? cleaned.substring(0, 200) + '...' : cleaned;
        }

        // Generate summary from title if no summary provided
        const title = this.cleanText(update.title);
        if (title.length > 100) {
            return title.substring(0, 100) + '...';
        }

        return title;
    }

    /**
     * Normalize date
     * @param {string|Date} date - Date to normalize
     * @returns {string} ISO date string
     */
    normalizeDate(date) {
        try {
            const d = new Date(date);
            if (isNaN(d.getTime())) {
                console.warn('Invalid date provided:', date);
                return new Date().toISOString();
            }
            return d.toISOString();
        } catch (error) {
            console.warn('Failed to normalize date:', error);
            return new Date().toISOString();
        }
    }

    /**
     * Validate and normalize URL to ensure it exists
     * @param {string} url - URL to validate
     * @returns {string} Validated URL that definitely exists
     */
    validateUrl(url) {
        // List of guaranteed valid AWS URLs
        const validAWSUrls = [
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
            'https://aws.amazon.com/fargate/',
            'https://aws.amazon.com/cloudwatch/',
            'https://aws.amazon.com/vpc/',
            'https://aws.amazon.com/cloudfront/',
            'https://aws.amazon.com/sagemaker/',
            'https://aws.amazon.com/bedrock/',
            'https://aws.amazon.com/iam/',
            'https://aws.amazon.com/kms/'
        ];
        
        if (!url) return 'https://aws.amazon.com/about-aws/whats-new/';
        
        // If URL is in our valid list, use it
        if (validAWSUrls.includes(url)) {
            return url;
        }
        
        try {
            const urlObj = new URL(url);
            // Check if it's a known AWS service page
            if (urlObj.hostname === 'aws.amazon.com') {
                const path = urlObj.pathname.toLowerCase();
                const knownPaths = ['/ec2/', '/lambda/', '/s3/', '/rds/', '/dynamodb/', '/eks/', '/ecs/', '/fargate/', '/cloudwatch/', '/vpc/', '/cloudfront/', '/sagemaker/', '/bedrock/', '/iam/', '/kms/', '/blogs/', '/about-aws/whats-new/'];
                
                for (const knownPath of knownPaths) {
                    if (path.startsWith(knownPath)) {
                        return `https://aws.amazon.com${knownPath}`;
                    }
                }
            }
        } catch {
            // Invalid URL format
        }
        
        // Default to What's New page (guaranteed to exist)
        return 'https://aws.amazon.com/about-aws/whats-new/';
    }

    /**
     * Normalize source type
     * @param {string} sourceType - Raw source type
     * @returns {string} Normalized source type
     */
    normalizeSourceType(sourceType) {
        if (!sourceType) return 'unknown';
        
        const normalized = sourceType.toLowerCase().trim();
        const validTypes = ['whats-new', 'blog', 'documentation', 'announcement'];
        
        return validTypes.includes(normalized) ? normalized : 'unknown';
    }

    /**
     * Extract keywords from update
     * @param {Object} update - Update object
     * @returns {Array} Array of keywords
     */
    extractKeywords(update) {
        const text = `${update.title} ${update.summary || ''} ${update.service}`;
        const words = text.toLowerCase().match(/\b\w{3,}\b/g) || [];
        
        const stopWords = new Set([
            'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'now', 'new',
            'has', 'have', 'will', 'been', 'this', 'that', 'with', 'from', 'they', 'more'
        ]);
        
        const keywords = [...new Set(words)]
            .filter(word => !stopWords.has(word))
            .slice(0, 10);
        
        return keywords;
    }

    /**
     * Enrich update with additional metadata
     * @param {Object} update - Update to enrich
     * @returns {Object} Enriched update
     */
    enrichUpdate(update) {
        return {
            ...update,
            displayDate: window.Utils.DateUtils.formatDate(update.date),
            relativeDate: window.Utils.DateUtils.formatRelativeTime(update.date),
            year: window.Utils.DateUtils.getYear(update.date),
            isRecent: this.isRecentUpdate(update.date),
            priority: this.calculatePriority(update),
            searchableText: this.createSearchableText(update)
        };
    }

    /**
     * Check if update is recent (within last 7 days)
     * @param {string} date - Date string
     * @returns {boolean} True if recent
     */
    isRecentUpdate(date) {
        const updateDate = new Date(date);
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return updateDate > weekAgo;
    }

    /**
     * Calculate priority score for update
     * @param {Object} update - Update object
     * @returns {number} Priority score (higher = more important)
     */
    calculatePriority(update) {
        let score = 0;
        
        // Category priority
        const categoryScores = {
            'ga': 10,
            'preview': 8,
            'feature': 6,
            'change': 4,
            'blog': 2,
            'other': 1
        };
        score += categoryScores[update.category] || 1;
        
        // Recency bonus
        if (update.isRecent) score += 5;
        
        // Popular services bonus
        const popularServices = [
            'Amazon EC2', 'Amazon S3', 'AWS Lambda', 'Amazon RDS',
            'Amazon CloudWatch', 'Amazon VPC', 'Amazon EKS'
        ];
        if (popularServices.includes(update.service)) score += 3;
        
        return score;
    }

    /**
     * Create searchable text for update
     * @param {Object} update - Update object
     * @returns {string} Searchable text
     */
    createSearchableText(update) {
        return [
            update.service,
            update.category,
            update.title,
            update.summary,
            ...update.keywords
        ].join(' ').toLowerCase();
    }

    /**
     * Remove duplicate updates
     * @param {Array} updates - Updates array
     * @returns {Array} Deduplicated updates
     */
    removeDuplicates(updates) {
        const seen = new Set();
        return updates.filter(update => {
            const key = `${update.service}-${update.title}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    }

    /**
     * Sort updates by date (newest first)
     * @param {Array} updates - Updates to sort
     * @returns {Array} Sorted updates
     */
    sortUpdatesByDate(updates) {
        return updates.sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            
            // Handle invalid dates
            if (isNaN(dateA.getTime())) return 1;
            if (isNaN(dateB.getTime())) return -1;
            
            // Sort newest first (descending order)
            return dateB.getTime() - dateA.getTime();
        });
    }

    /**
     * Group updates by service
     * @param {Array} updates - Updates to group
     * @returns {Object} Grouped updates
     */
    groupByService(updates) {
        return updates.reduce((groups, update) => {
            const service = update.service;
            if (!groups[service]) groups[service] = [];
            groups[service].push(update);
            return groups;
        }, {});
    }

    /**
     * Group updates by category
     * @param {Array} updates - Updates to group
     * @returns {Object} Grouped updates
     */
    groupByCategory(updates) {
        return updates.reduce((groups, update) => {
            const category = update.category;
            if (!groups[category]) groups[category] = [];
            groups[category].push(update);
            return groups;
        }, {});
    }

    /**
     * Group updates by year
     * @param {Array} updates - Updates to group
     * @returns {Object} Grouped updates
     */
    groupByYear(updates) {
        return updates.reduce((groups, update) => {
            const year = update.year;
            if (!groups[year]) groups[year] = [];
            groups[year].push(update);
            return groups;
        }, {});
    }

    /**
     * Get processing statistics
     * @param {Array} updates - Processed updates
     * @returns {Object} Processing statistics
     */
    getProcessingStats(updates) {
        const stats = {
            total: updates.length,
            byCategory: this.groupByCategory(updates),
            byService: this.groupByService(updates),
            byYear: this.groupByYear(updates),
            recent: updates.filter(u => u.isRecent).length,
            sources: {}
        };

        // Count by source type
        updates.forEach(update => {
            const sourceType = update.sourceType;
            stats.sources[sourceType] = (stats.sources[sourceType] || 0) + 1;
        });

        return stats;
    }
}

// Create global data processor instance
window.DataProcessor = new DataProcessor();