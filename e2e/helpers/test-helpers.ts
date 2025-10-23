// e2e/helpers/test-helpers.ts
import { Page, expect } from '@playwright/test';

export class TestHelpers {
  constructor(private page: Page) {}

  /**
   * Login helper
   */
  async login(email: string = 'test@example.com', password: string = 'testpassword123') {
    await this.page.goto('/login');
    await this.page.fill('[data-testid="email-input"]', email);
    await this.page.fill('[data-testid="password-input"]', password);
    await this.page.click('[data-testid="login-button"]');
    
    // Wait for successful login
    await this.page.waitForResponse(resp => 
      resp.url().includes('/graphql') && 
      !!resp.request().postData()?.includes('login')
    );
    
    // Verify redirect
    await expect(this.page).toHaveURL(/\/(dashboard|home)/);
  }

  /**
   * Logout helper
   */
  async logout() {
    await this.page.click('[data-testid="user-menu"]');
    await this.page.click('[data-testid="logout-button"]');
    await expect(this.page).toHaveURL('/');
  }

  /**
   * Wait for GraphQL query/mutation
   */
  async waitForGraphQL(operationName: string) {
    return this.page.waitForResponse(resp => 
      resp.url().includes('/graphql') && 
      !!resp.request().postData()?.includes(operationName)
    );
  }

  /**
   * Search for movies
   */
  async searchMovies(query: string) {
    await this.page.fill('[data-testid="search-input"]', query);
    await this.page.click('[data-testid="search-button"]');
    await this.waitForGraphQL('searchMovies');
  }

  /**
   * Add movie to wishlist
   */
  async addToWishlist(movieSelector: string = '[data-testid="movie-card"]') {
    const movie = this.page.locator(movieSelector).first();
    await movie.locator('[data-testid="add-wishlist"]').click();
    await this.waitForGraphQL('addToList');
  }

  /**
   * Mark movie as watched
   */
  async markAsWatched(movieSelector: string = '[data-testid="movie-card"]') {
    const movie = this.page.locator(movieSelector).first();
    await movie.locator('[data-testid="mark-watched"]').click();
    await this.waitForGraphQL('moveToWatched');
  }

  /**
   * Navigate to page and wait for movies to load
   */
  async navigateToMovies(path: string = '/') {
    await this.page.goto(path);
    await this.page.waitForSelector('[data-testid="movie-card"]', { timeout: 10000 });
  }

  /**
   * Apply genre filter
   */
  async filterByGenre(genreId: number) {
    await this.page.click(`[data-testid="genre-filter-${genreId}"]`);
    await this.waitForGraphQL('moviesByGenre');
  }

  /**
   * Apply sorting
   */
  async sortMovies(sortBy: string) {
    await this.page.selectOption('[data-testid="sort-select"]', sortBy);
    await this.waitForGraphQL('discoverMovies');
  }

  /**
   * Check if element is in viewport
   */
  async isInViewport(selector: string) {
    return this.page.evaluate((sel) => {
      const element = document.querySelector(sel);
      if (!element) return false;
      
      const rect = element.getBoundingClientRect();
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
      );
    }, selector);
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics() {
    return this.page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const paint = performance.getEntriesByType('paint');
      
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        domInteractive: navigation.domInteractive - navigation.fetchStart,
        firstPaint: paint.find(p => p.name === 'first-paint')?.startTime,
        firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime,
      };
    });
  }

  /**
   * Mock GraphQL response
   */
  async mockGraphQLResponse(operationName: string, response: any) {
    await this.page.route('**/graphql', route => {
      if (route.request().postData()?.includes(operationName)) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: response })
        });
      } else {
        route.continue();
      }
    });
  }

  /**
   * Take screenshot with timestamp
   */
  async takeScreenshot(name: string) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await this.page.screenshot({ 
      path: `./e2e/screenshots/${name}-${timestamp}.png`,
      fullPage: true 
    });
  }

  /**
   * Check accessibility
   */
  async checkAccessibility(selector?: string) {
    const violations = await this.page.evaluate((sel) => {
      const checkElement = sel ? document.querySelector(sel) : document.body;
      if (!checkElement) return [];
      
      const issues: string[] = [];
      
      // Check for alt text on images
      const images = checkElement.querySelectorAll('img');
      images.forEach(img => {
        if (!img.alt && !img.getAttribute('aria-label')) {
          issues.push(`Image missing alt text: ${img.src}`);
        }
      });
      
      // Check for labels on form inputs
      const inputs = checkElement.querySelectorAll('input, select, textarea');
      inputs.forEach(input => {
        const id = input.id;
        if (id) {
          const label = document.querySelector(`label[for="${id}"]`);
          if (!label && !input.getAttribute('aria-label')) {
            issues.push(`Input missing label: ${id}`);
          }
        }
      });
      
      // Check for heading hierarchy
      const headings = checkElement.querySelectorAll('h1, h2, h3, h4, h5, h6');
      let lastLevel = 0;
      headings.forEach(heading => {
        const level = parseInt(heading.tagName[1]);
        if (level > lastLevel + 1) {
          issues.push(`Heading hierarchy skip: ${heading.tagName} after H${lastLevel}`);
        }
        lastLevel = level;
      });
      
      return issues;
    }, selector);
    
    return violations;
  }
}

/**
 * Database helper for test data management
 */
export class DatabaseHelper {
  private prisma: any;
  private initialized: Promise<void>;

  constructor() {
    this.initialized = this.initializePrisma();
  }

  private async initializePrisma() {
    try {
      // Try to import from backend node_modules
      const { PrismaClient } = await import('../../backend/node_modules/@prisma/client/index.js');
      this.prisma = new PrismaClient({
        datasources: {
          db: {
            url: process.env.TEST_DATABASE_URL || 'postgresql://user:password@localhost:5432/movie_test',
          },
        },
      });
    } catch (error) {
        console.error('Failed to initialize Prisma client:', error);
        throw new Error('Prisma client not found. Run: cd backend && npx prisma generate');
    }
  }

  private async ensureInitialized() {
    await this.initialized;
  }

  async cleanDatabase() {
    await this.ensureInitialized();
    await this.prisma.$transaction([
      this.prisma.userMovie.deleteMany(),
      this.prisma.userFollows.deleteMany(),
      this.prisma.movie.deleteMany(),
      this.prisma.user.deleteMany(),
    ]);
  }

  async createTestMovie(data = {}) {
    await this.ensureInitialized();
    return this.prisma.movie.create({
      data: {
        tmdbId: Math.floor(Math.random() * 100000),
        title: 'Test Movie',
        year: 2024,
        posterPath: '/test.jpg',
        ...data
      }
    });
  }

  async createUserMovie(userId: string, movieId: string, data = {}) {
    await this.ensureInitialized();
    return this.prisma.userMovie.create({
      data: {
        userId,
        movieId,
        status: 'WISHLIST',
        ...data
      }
    });
  }

  async getUserMovies(userId: string) {
    await this.ensureInitialized();
    return this.prisma.userMovie.findMany({
      where: { userId },
      include: { movie: true }
    });
  }

  async disconnect() {
    await this.ensureInitialized();
    await this.prisma.$disconnect();
  }
}

/**
 * API helper for direct GraphQL testing
 */
export class APIHelper {
  constructor(private baseURL: string = 'http://localhost:3001/graphql') {}

  async query(query: string, variables = {}, token?: string) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(this.baseURL, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables })
    });

    return response.json();
  }

  async getPopularMovies(page = 1) {
    const query = `
      query GetPopularMovies($page: Int) {
        popularMovies(page: $page) {
          page
          total_pages
          total_results
          results {
            id
            title
            release_date
            poster_path
            vote_average
          }
        }
      }
    `;
    
    return this.query(query, { page });
  }

  async searchMovies(searchQuery: string, page = 1) {
    const query = `
      query SearchMovies($query: String!, $page: Int) {
        searchMovies(query: $query, page: $page) {
          page
          total_pages
          total_results
          results {
            id
            title
            release_date
            poster_path
            vote_average
          }
        }
      }
    `;
    
    return this.query(query, { query: searchQuery, page });
  }

  async login(email: string, password: string) {
    const mutation = `
      mutation Login($email: String!, $password: String!) {
        login(email: $email, password: $password) {
          success
          token
          user {
            id
            email
            name
          }
        }
      }
    `;
    
    return this.query(mutation, { email, password });
  }
}

/**
 * Custom test fixtures
 */
export const customTest = {
  async withAuth(page: Page, testFn: () => Promise<void>) {
    const helper = new TestHelpers(page);
    await helper.login();
    await testFn();
    await helper.logout();
  },

  async withCleanDB(testFn: () => Promise<void>) {
    const db = new DatabaseHelper();
    await db.cleanDatabase();
    await testFn();
    await db.disconnect();
  },

  async withMockData(page: Page, mockData: any, testFn: () => Promise<void>) {
    await page.route('**/graphql', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: mockData })
      });
    });
    
    await testFn();
    
    await page.unroute('**/graphql');
  }
};
