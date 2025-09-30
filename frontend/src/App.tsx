// src/App.tsx
import SimpleTest from './components/SimpleTest';
import { MovieCardDemo } from './components/movieCard/MovieCard';

function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'system-ui' }}>
      <h1>Apollo Client v4 - Backend Connection Test</h1>
      <SimpleTest />
      <MovieCardDemo />
    </div>
  );
}

export default App;