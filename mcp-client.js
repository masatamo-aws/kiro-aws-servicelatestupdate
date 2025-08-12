/**
 * MCP Client for AWS Service Latest Update
 * Handles communication with MCP tools
 */

class MCPClient {
    constructor() {
        this.isAvailable = this.checkMCPAvailability();
        this.rateLimitDelay = 1000; // 1 second between requests
        this.lastRequestTime = 0;
    }

    /**
     * Check if MCP tools are available
     * @returns {boolean} True if MCP is available
     */
    checkMCPAvailability() {
        return !!(
            window.mcp_aws_knowledge_mcp_server_aws___search_documentation ||
            window.mcp_fetch_fetch
        );
    }

    /**
     * Rate limit requests
     * @returns {Promise} Promise that resolves after rate limit delay
     */
    async rateLimit() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        
        if (timeSinceLastRequest < this.rateLimitDelay) {
            const delay = this.rateLimitDelay - timeSinceLastRequest;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
        
        this.lastRequestTime = Date.now();
    }

    /**
     * Search AWS documentation using MCP
     * @param {string} searchPhrase - Search phrase
     * @param {number} limit - Maximum results
     * @returns {Promise<Array>} Search results
     */
    async searchDocumentation(searchPhrase, limit = 10) {
        if (!this.isAvailable) {
            throw new Error('MCP tools not available');
        }

        await this.rateLimit();

        try {
            // Try to use the MCP AWS documentation search
            if (typeof mcp_aws_knowledge_mcp_server_aws___search_documentation === 'function') {
                const response = await mcp_aws_knowledge_mcp_server_aws___search_documentation({
                    search_phrase: searchPhrase,
                    limit: limit
                });
                
                return response?.response?.payload?.content?.result || [];
            }
            
            throw new Error('AWS documentation search MCP tool not available');
        } catch (error) {
            console.warn('MCP documentation search failed:', error);
            return [];
        }
    }

    /**
     * Fetch URL content using MCP
     * @param {string} url - URL to fetch
     * @param {number} maxLength - Maximum content length
     * @returns {Promise<string>} Page content
     */
    async fetchUrl(url, maxLength = 10000) {
        if (!this.isAvailable) {
            throw new Error('MCP tools not available');
        }

        await this.rateLimit();

        try {
            // Try to use the MCP fetch tool
            if (typeof mcp_fetch_fetch === 'function') {
                const response = await mcp_fetch_fetch({
                    url: url,
                    max_length: maxLength
                });
                
                return response || '';
            }
            
            throw new Error('Fetch MCP tool not available');
        } catch (error) {
            console.warn('MCP fetch failed:', error);
            return '';
        }
    }

    /**
     * Get AWS documentation recommendations
     * @param {string} url - Base URL for recommendations
     * @returns {Promise<Array>} Recommendations
     */
    async getRecommendations(url) {
        if (!this.isAvailable) {
            return [];
        }

        await this.rateLimit();

        try {
            // Try to use the MCP AWS recommendations tool
            if (typeof mcp_aws_knowledge_mcp_server_aws___recommend === 'function') {
                const response = await mcp_aws_knowledge_mcp_server_aws___recommend({
                    url: url
                });
                
                return response?.recommendations || [];
            }
            
            return [];
        } catch (error) {
            console.warn('MCP recommendations failed:', error);
            return [];
        }
    }

    /**
     * Read AWS documentation page
     * @param {string} url - Documentation URL
     * @param {number} maxLength - Maximum content length
     * @returns {Promise<string>} Page content
     */
    async readDocumentation(url, maxLength = 15000) {
        if (!this.isAvailable) {
            throw new Error('MCP tools not available');
        }

        await this.rateLimit();

        try {
            // Try to use the MCP AWS documentation reader
            if (typeof mcp_aws_knowledge_mcp_server_aws___read_documentation === 'function') {
                const response = await mcp_aws_knowledge_mcp_server_aws___read_documentation({
                    url: url,
                    max_length: maxLength
                });
                
                return response?.content || '';
            }
            
            // Fallback to general fetch
            return await this.fetchUrl(url, maxLength);
        } catch (error) {
            console.warn('MCP documentation read failed:', error);
            return '';
        }
    }

    /**
     * Batch search multiple terms
     * @param {Array} searchTerms - Array of search terms
     * @param {number} limit - Results per term
     * @returns {Promise<Array>} Combined results
     */
    async batchSearch(searchTerms, limit = 5) {
        const allResults = [];
        
        for (const term of searchTerms) {
            try {
                const results = await this.searchDocumentation(term, limit);
                allResults.push(...results);
            } catch (error) {
                console.warn(`Batch search failed for term "${term}":`, error);
            }
        }
        
        return allResults;
    }

    /**
     * Get MCP client status
     * @returns {Object} Status information
     */
    getStatus() {
        return {
            isAvailable: this.isAvailable,
            availableTools: {
                searchDocumentation: typeof mcp_aws_knowledge_mcp_server_aws___search_documentation === 'function',
                fetchUrl: typeof mcp_fetch_fetch === 'function',
                getRecommendations: typeof mcp_aws_knowledge_mcp_server_aws___recommend === 'function',
                readDocumentation: typeof mcp_aws_knowledge_mcp_server_aws___read_documentation === 'function'
            },
            rateLimitDelay: this.rateLimitDelay,
            lastRequestTime: this.lastRequestTime
        };
    }

    /**
     * Test MCP connection
     * @returns {Promise<boolean>} True if connection works
     */
    async testConnection() {
        try {
            const results = await this.searchDocumentation('AWS test', 1);
            return Array.isArray(results);
        } catch (error) {
            console.warn('MCP connection test failed:', error);
            return false;
        }
    }
}

// Create global MCP client instance
window.MCPClient = new MCPClient();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MCPClient;
}