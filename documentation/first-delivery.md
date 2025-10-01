# First Delivery

## Project Status

This is the first delivery of the Movie App project. The application uses mock data to demonstrate UI and core functionality. Backend and database integration will be added in later deliveries.

### Implemented features

- **Search movies** via search field (mock dataset)  
- **Movie list view** with poster, title, rating
- **Detail view** showing movie information (overview, release date, poster)
- **Rate movies** locally using `LocalStorage`  
- **Sorting & filtering** applied to mock dataset  
- **Responsive UI** for desktop and mobile

---

## Technology Stack

- **Frontend:** React + TypeScript, Vite  
- **State & Persistence:** LocalStorage for storing user ratings  
- **Testing:** Vitest + React Testing Library  
- **Styling:** Plain CSS  
- **Code Quality:** ESLint + Prettier  

---

## Setup & Usage

### Fronted

```bash
git clone <https://git.ntnu.no/IT2810-H25/T04-Project-2.git>
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run dev
```

---

## Testing

Run unit and component tests:

```bash
npm test
```

Tests currently cover:

---

## AI usage

---

## Next Delivery

- Connect to TMDB for dynamic data
- Implement GraphQL backend for search, filtering and ratings persistence
- Add pagination/infinite scroll for large result sets
- Expand testing to backend integration and end-to-end flows
