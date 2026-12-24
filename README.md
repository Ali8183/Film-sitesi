# Kare25 · Film catalog
Explore films, open a detail page and save favorites. The React client also includes profile, registration and film editing views.

## Code tour
- [Pages](src/pages) contain the browsing and editing flows.
- [FavoritesContext](src/context/FavoritesContext.tsx) manages favorites independently of the theme.
- [ProtectedRoute](src/components/ProtectedRoute.tsx) gates restricted views.

## Run locally
With Node.js and npm, run `npm install` and `npm run dev` at the root. Open the Vite URL. Check the client’s API configuration before testing features that require remote data. Run `npm run build` to type-check and build the client.
