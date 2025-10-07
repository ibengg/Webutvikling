// frontend/src/components/MovieCard/MovieCard.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MovieCard, { type MovieCardProps } from './MovieCard';

describe('MovieCard', () => {
  const defaultProps: MovieCardProps = {
    id: '1',
    title: 'Inception',
    year: '2010',
    cover: 'inception-cover.jpg'
  };

  describe('Rendering', () => {
    it('renders movie title and year correctly', () => {
      render(<MovieCard {...defaultProps} />);
      
      expect(screen.getByText('Inception')).toBeInTheDocument();
      expect(screen.getByText('(2010)')).toBeInTheDocument();
    });

    it('renders movie poster with correct src and alt', () => {
      render(<MovieCard {...defaultProps} />);
      
      const img = screen.getByRole('img', { name: 'Inception' });
      expect(img).toHaveAttribute('src', 'inception-cover.jpg');
      expect(img).toHaveAttribute('alt', 'Inception');
      expect(img).toHaveAttribute('loading', 'lazy');
    });

    it('renders with correct aria-label', () => {
      render(<MovieCard {...defaultProps} />);
      
      const card = screen.getByLabelText('Inception (2010)');
      expect(card).toBeInTheDocument();
    });

    it('shows full title in title attribute for long titles', () => {
      const longTitleProps = {
        ...defaultProps,
        title: 'Interstellarrrrrrrrrrrrrrrrrrrrrrrrrrrrrr'
      };
      render(<MovieCard {...longTitleProps} />);
      
      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toHaveAttribute('title', 'Interstellarrrrrrrrrrrrrrrrrrrrrrrrrrrrrr (2010)');
    });
  });

  describe('Interactive Mode (with onClick)', () => {
    it('becomes interactive when onClick is provided', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    it('calls onClick with movie id when clicked', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button');
      fireEvent.click(card);
      
      expect(handleClick).toHaveBeenCalledWith('1');
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('calls onClick when Enter key is pressed', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button');
      fireEvent.keyDown(card, { key: 'Enter' });
      
      expect(handleClick).toHaveBeenCalledWith('1');
    });

    it('calls onClick when Space key is pressed', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button');
      fireEvent.keyDown(card, { key: ' ' });
      
      expect(handleClick).toHaveBeenCalledWith('1');
    });

    it('prevents default behavior for Space key', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button');
      const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true });
      const preventDefaultSpy = vi.spyOn(event, 'preventDefault');
      
      card.dispatchEvent(event);
      
      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('ignores other keys when pressed', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button');
      fireEvent.keyDown(card, { key: 'a' });
      fireEvent.keyDown(card, { key: 'Escape' });
      
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Non-Interactive Mode (without onClick)', () => {
    it('is not interactive when onClick is not provided', () => {
      render(<MovieCard {...defaultProps} />);
      
      const card = screen.getByLabelText('Inception (2010)');
      expect(card).not.toHaveAttribute('role', 'button');
      expect(card).not.toHaveAttribute('tabIndex');
    });

    it('does not respond to clicks without onClick', () => {
      render(<MovieCard {...defaultProps} />);
      
      const card = screen.getByLabelText('Inception (2010)');
      // Should not throw error when clicking
      fireEvent.click(card);
      
      // Card should still be in document (no crash)
      expect(card).toBeInTheDocument();
    });

    it('does not respond to keyboard events without onClick', () => {
      render(<MovieCard {...defaultProps} />);
      
      const card = screen.getByLabelText('Inception (2010)');
      
      // Should not throw error when pressing keys
      fireEvent.keyDown(card, { key: 'Enter' });
      fireEvent.keyDown(card, { key: ' ' });
      
      expect(card).toBeInTheDocument();
    });
  });
/*
  describe('MovieCardDemo', () => {
    it('renders multiple movie cards', () => {
      render(<MovieCard id={''} title={''} year={''} />);
      
      expect(screen.getByText('Inception')).toBeInTheDocument();
      expect(screen.getByText('Max Manus')).toBeInTheDocument();
      expect(screen.getByText(/Interstellar/)).toBeInTheDocument();
    });

    it('renders correct years for demo movies', () => {
      render(<MovieCard id={''} title={''} year={''} />);
      
      expect(screen.getByText('(2010)')).toBeInTheDocument();
      expect(screen.getByText('(2008)')).toBeInTheDocument();
      expect(screen.getByText('(2014)')).toBeInTheDocument();
    });

    it('applies movieGrid class to container', () => {
      const { container } = render(<MovieCard id={''} title={''} year={''} />);
      
      const grid = container.querySelector('.movieGrid');
      expect(grid).toBeInTheDocument();
      expect(grid?.children).toHaveLength(3);
    });
  }); */

  describe('Edge Cases', () => {
    it('handles empty strings for title and year', () => {
      const emptyProps: MovieCardProps = {
        id: '1',
        title: '',
        year: '',
        cover: null
      };
      
      render(<MovieCard {...emptyProps} />);
      
      // Should render without crashing
      const card = screen.getByLabelText('()');
      expect(card).toBeInTheDocument();
    });

    it('handles very long movie titles gracefully', () => {
      const longTitle = 'A'.repeat(100);
      const longProps = {
        ...defaultProps,
        title: longTitle
      };
      
      render(<MovieCard {...longProps} />);
      
      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toHaveAttribute('title', `${longTitle} (2010)`);
    });

    it('handles special characters in title', () => {
      const specialProps = {
        ...defaultProps,
        title: 'Mission: Impossible – Dead Reckoning Part One'
      };
      
      render(<MovieCard {...specialProps} />);
      
      expect(screen.getByText('Mission: Impossible – Dead Reckoning Part One')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('can be navigated to with Tab key when interactive', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();
      
      render(
        <div>
          <button>Previous Element</button>
          <MovieCard {...defaultProps} onClick={handleClick} />
          <button>Next Element</button>
        </div>
      );
      
      const previousButton = screen.getByText('Previous Element');
      const movieCard = screen.getByRole('button', { name: 'Inception (2010)' });
      
      previousButton.focus();
      await user.tab();
      
      expect(document.activeElement).toBe(movieCard);
    });

    it('provides appropriate role and aria attributes when interactive', () => {
      const handleClick = vi.fn();
      render(<MovieCard {...defaultProps} onClick={handleClick} />);
      
      const card = screen.getByRole('button', { name: 'Inception (2010)' });
      expect(card).toHaveAttribute('aria-label', 'Inception (2010)');
      expect(card).toHaveAttribute('tabIndex', '0');
    });
  });
});