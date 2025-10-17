// Import the RestaurantListings component that will display the restaurant data
import RestaurantListings from "@/src/components/RestaurantListings.jsx";
// Import the getRestaurants function to fetch restaurant data from Firestore
import { getRestaurants } from "@/src/lib/firebase/firestore.js";
// Import function to get authenticated Firebase app for server-side operations
import { getAuthenticatedAppForUser } from "@/src/lib/firebase/serverApp.js";
// Import Firestore instance creation function from Firebase
import { getFirestore } from "firebase/firestore";

// Force next.js to treat this route as server-side rendered
// Without this line, during the build process, next.js will treat this route as static and build a static HTML file for it

// Export configuration to force dynamic rendering (server-side rendering)
export const dynamic = "force-dynamic";

// This line also forces this route to be server-side rendered
// export const revalidate = 0;

// Main Home component that serves as the page component for the root route
export default async function Home(props) {
  // Extract search parameters from the URL query string (e.g., ?city=London&category=Indian)
  const searchParams = await props.searchParams;
  // Using searchParams which Next.js provides, allows the filtering to happen on the server-side, for example:
  // ?city=London&category=Indian&sort=Review
  
  // Get authenticated Firebase app instance for server-side database operations
  const { firebaseServerApp } = await getAuthenticatedAppForUser();
  
  // Fetch restaurant data from Firestore using the authenticated app and search parameters
  const restaurants = await getRestaurants(
    getFirestore(firebaseServerApp),
    searchParams
  );
  
  // Return the main page structure with restaurant listings
  return (
    <main className="main__home">
      {/* Pass the fetched restaurants and search parameters to the RestaurantListings component */}
      <RestaurantListings
        initialRestaurants={restaurants}
        searchParams={searchParams}
      />
    </main>
  );
}

