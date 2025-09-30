import React from 'react';
import '../../index.css';
import { MovieCardDemo } from '../../components/movieCard/MovieCard';

const HomePage: React.FC = () => {
  return (
    <div>
      <h2>Home Page</h2>
      <MovieCardDemo />
    </div>
  );
};

export default HomePage;