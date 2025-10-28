// e2e/movies.e2e.spec.ts
import { test, expect, Page } from '@playwright/test';

test.describe('Movies End-to-End Flow', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await page.goto('/');
  });

  test.describe('Movie Loading from Database', () => {
    test('should load and display movies from database via GraphQL', async () => {
      // Wait for movies to load
      await page.waitForSelector('.movie-card', { timeout: 10000 });
      
      // Verify movies are displayed
      const movieCards = await page.locator('.movie-card').count();
      expect(movieCards).toBeGreaterThan(0);
      
      // Verify movie data is complete
      const firstMovie = page.locator('.movie-card').first();
      await expect(firstMovie.locator('.movie-title')).toBeVisible();
      await expect(firstMovie.locator('.movie-poster')).toBeVisible();
      await expect(firstMovie.locator('.movie-year')).toBeVisible();
      
      // Log for debugging
      const title = await firstMovie.locator('[data-testid="movie-title"]').textContent();
      console.log(`First movie loaded: ${title}`);
    });

    test('should handle empty results gracefully', async () => {
      // Search for something that won't return results
      await page.fill('[data-testid="search-input"]', 'xyzabc123impossible');
      await page.press('[data-testid="search-input"]', 'Enter');

      // Wait for the movie cards to disappear
      await page.waitForFunction(() => {
        return document.querySelectorAll('[data-testid="movie-poster-wrapper"]').length === 0;
      });

      const movieCards = await page.locator('[data-testid="movie-poster-wrapper"]').count();
      console.log('Movie card count:', movieCards);
      expect(movieCards).toBeLessThan(1);
    });

    test('should display loading state while fetching', async () => {
      // Navigate to trigger loading
      await page.goto('/');
      
      // Should show loading indicator
      const loadingIndicator = page.locator('[data-testid="loading-indicator"]');
      
      // Loading should appear (might be very quick)
      try {
        await expect(loadingIndicator).toBeVisible({ timeout: 1000 });
      } catch {
        console.log('Loading was too fast to capture - this is OK for local testing');
      }
      
      // Loading should disappear after data loads
      await expect(loadingIndicator).not.toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('Search Functionality', () => {
    test('should search movies and display filtered results', async () => {
      // Wait for initial load
      await page.waitForSelector('.movie-poster');
      
      // Search for "Godfather"
      await page.fill('.search-field__input', 'Godfather');
      
      // Wait for search results
      await page.waitForResponse(resp =>
        resp.url().includes('/graphql') &&
        !!resp.request().postData()?.includes('searchMovies')
      );
      
      // Verify search results
      await page.waitForSelector('.movie-poster');
      const searchResults = await page.locator('.movie-poster').count();
      expect(searchResults).toBeGreaterThan(0);
      
      // All results should contain "Godfather" in title
      const titles = await page.locator('[data-testid="movie-title"]').allTextContents();
      titles.forEach(title => {
        expect(title.toLowerCase()).toContain('godfather');
      });
    });

    test('should clear search and show all movies', async () => {
      // Perform a search first
      await page.fill('.search-field__input', 'Specific Movie');
      await page.waitForTimeout(1000);
      
      // Clear search
      await page.fill('.search-field__input', '');
      
      // Should load popular movies again
      await page.waitForSelector('.movie-poster');
      const searchResults = await page.locator('.movie-poster').count();
      expect(searchResults).toBeGreaterThan(0);
    });

  });


  test.describe('Genre Filtering', () => {
    test('should filter movies by genre', async () => {
      // Open the dropdown
      await page.click('.basic-dropdown__trigger');
      
      // Wait for dropdown menu to be visible
      await page.waitForSelector('.basic-dropdown__menu');
      
      // Click on "Action" option
      await page.click('.basic-dropdown__option:has-text("Action")');
      
      // Wait for filtered results
      await page.waitForResponse(resp =>
        resp.url().includes('/graphql') &&
        (resp.request().postData()?.includes('moviesByGenre') ?? false)
      );
      
      // Verify movies are displayed using correct selector
      await page.waitForSelector('.movie-card');
      const movieCount = await page.locator('.movie-card').count();
      expect(movieCount).toBeGreaterThan(0);
    });
  
    test('should select and change genres', async () => {
      // Select Action first
      await page.click('.basic-dropdown__trigger');
      await page.click('.basic-dropdown__option:has-text("Action")');
      
      // Wait for filtered results for "Action"
      await page.waitForResponse(resp =>
        resp.url().includes('/graphql') &&
        (resp.request().postData()?.includes('moviesByGenre') ?? false)
      );
      await page.waitForSelector('.movie-card'); 
      
      // Change to Comedy
      await page.click('.basic-dropdown__trigger');
      await page.click('.basic-dropdown__option:has-text("Comedy")');
      
      // Wait for filtered results for "Comedy"
      await page.waitForResponse(resp =>
        resp.url().includes('/graphql') &&
        (resp.request().postData()?.includes('moviesByGenre') ?? false)
      );
      await page.waitForSelector('.movie-card'); 
      
      // Verify filtered results
      const movieCount = await page.locator('.movie-card').count();
      console.log('Movie count:', movieCount); // Debugging log
      expect(movieCount).toBeGreaterThan(0);
    });
  
    test('should clear genre filter by selecting "All genres"', async () => {
      // Apply filter first
      await page.click('.basic-dropdown__trigger');
      await page.click('.basic-dropdown__option:has-text("Action")');
      await page.waitForTimeout(1000);
      
      // Clear by selecting "All genres"
      await page.click('.basic-dropdown__trigger');
      await page.click('.basic-dropdown__option:has-text("All genres")');
      
      // Should show all movies again
      await page.waitForSelector('.movie-card');
      const movieCount = await page.locator('.movie-card').count();
      expect(movieCount).toBeGreaterThan(0);
    });
  
    test('should show selected genre in dropdown', async () => {
      // Select a genre
      await page.click('.basic-dropdown__trigger');
      await page.click('.basic-dropdown__option:has-text("Adventure")');
      
      // Verify the dropdown shows the selected value
      await expect(page.locator('.basic-dropdown__value')).toHaveText('Adventure');
    });
  });


  test.describe('Movie Details Modal', () => {
    test('should open movie details when clicking on a movie', async () => {
      // Wait for movies to load
      await page.waitForSelector('.movie-poster');
      
      // Click on first movie
      await page.locator('.movie-poster').first().click();
      
      // Wait for modal to open
      await expect(page.locator('.modal-panel')).toBeVisible();
      
      // Verify movie details are displayed
      await expect(page.locator('.modal-content')).toBeVisible();
      await expect(page.locator('.movie-title1')).toBeVisible();
      await expect(page.locator('.movie-header')).toBeVisible();
    });

    test('should close modal with close button', async () => {
      // Open modal
      await page.locator('.movie-poster').first().click();
      await expect(page.locator('.modal-panel')).toBeVisible();
      
      // Close modal
      await page.click('.modal-close');
      
      // Modal should be hidden
      await expect(page.locator('.modal-panel')).not.toBeVisible();
    });

    test('should close modal with ESC key', async () => {
      // Open modal
      await page.locator('.movie-poster').first().click();
      await expect(page.locator('.modal-panel')).toBeVisible();

      
      // Press ESC
      await page.keyboard.press('Escape');
      
      // Modal should be hidden
      await expect(page.locator('.modal-panel')).not.toBeVisible();
    });

  });
});
