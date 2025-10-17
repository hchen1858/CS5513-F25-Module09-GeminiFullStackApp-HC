// Import function to generate fake restaurant and review data for testing
import { generateFakeRestaurantsAndReviews } from "@/src/lib/fakeRestaurants.js";

// Import Firebase Firestore functions for database operations
import {
  collection,    // Create a reference to a collection
  onSnapshot,    // Listen to real-time changes in a collection
  query,         // Create a query for filtering and sorting data
  getDocs,       // Get all documents from a collection
  doc,           // Create a reference to a specific document
  getDoc,        // Get a single document
  updateDoc,     // Update a document's fields
  orderBy,       // Sort query results by a field
  Timestamp,     // Firebase timestamp type
  runTransaction, // Execute database operations in a transaction
  where,         // Filter query results by field conditions
  addDoc,        // Add a new document to a collection
  getFirestore,  // Get Firestore database instance
} from "firebase/firestore";

// Import the Firestore database instance from the client app configuration
import { db } from "@/src/lib/firebase/clientApp";

// Updates a restaurant's photo field with a public image URL
// Parameters: restaurantId (string) - ID of the restaurant to update
//             publicImageUrl (string) - URL of the image to set as the restaurant photo
export async function updateRestaurantImageReference(
  restaurantId,
  publicImageUrl
) {
  // Create a reference to the specific restaurant document
  const restaurantRef = doc(collection(db, "restaurants"), restaurantId);
  // Check if the reference is valid before updating
  if (restaurantRef) {
    // Update the restaurant document with the new photo URL
    await updateDoc(restaurantRef, { photo: publicImageUrl });
  }
}

// Inserts a new Firestore document representing the new review
// Updates number or ratings and average calculated rating
// Parameters: transaction - Firestore transaction object
//             docRef - Reference to the document being updated
//             newRatingDocument - New rating data to be added
//             review - Review data associated with the rating
const updateWithRating = async (
  transaction,
  docRef,
  newRatingDocument,
  review
) => {
  // Get the current restaurant document data within the transaction
  const restaurant = await transaction.get(docRef);
  const data = restaurant.data();
  // Calculate new number of ratings (increment by 1, defautl to 1 if no ratings exist)
  const newNumRatings = data?.numRatings ? data.numRatings + 1 : 1;
  // Calculate new sum of all ratings adding current rating to existing sum
  const newSumRating = (data?.sumRating || 0) + Number(review.rating);
  // Calculate new average rating (sum divided by count)
  const newAverage = newSumRating / newNumRatings;

  // Update the restaurant document with new rating statistics
  transaction.update(docRef, {
    numRatings: newNumRatings,
    sumRating: newSumRating,
    avgRating: newAverage,
  });

  // Add the new review document to the ratings subcollection
  transaction.set(newRatingDocument, {
    ...review,
    timestamp: Timestamp.fromDate(new Date()),
  });
};


// Adds new review to a restaurant,  updating rating
// Parameters: db - Firestore database instance
//             restaurantId (string) - ID of the restaurant to add review to
//             review (object) - Review data to be added
export async function addReviewToRestaurant(db, restaurantId, review) {
  // Validate that restaurantID parameter is provided
   if (!restaurantId) {
                throw new Error("No restaurant ID has been provided.");
        }
        // Validate that review parameter is provided
        if (!review) {
                throw new Error("A valid review has not been provided.");
        }

        try {
              // Create a reference to the specific restaurant document
                const docRef = doc(collection(db, "restaurants"), restaurantId);
                // Create a reference for the new rating document in the ratings subcollection
                const newRatingDocument = doc(
                        collection(db, `restaurants/${restaurantId}/ratings`)
                );

                // Execute the review addition within a Firestore transaction
                // This ensures data consistency by undating both the restaurant stats and adding the review atomically
                await runTransaction(db, transaction =>
                        updateWithRating(transaction, docRef, newRatingDocument, review)
                );
        } catch (error) {
                // Log the error for debugging
                console.error(
                        "There was an error adding the rating to the restaurant",
                        error
                );
                // Re-throw error to be handled by the calling function
                throw error;
        }
}

// Applies filtering and sorting options to a Firestore query
// Parameters: q - Base Firestore query object
//             filters - Object containing filter options: category, city, price, sort
// Returns: Modified query with applied filters and sorting
function applyQueryFilters(q, { category, city, price, sort }) {
  // Filter by restaurant category if specified
  if (category) {
    q = query(q, where("category", "==", category));
  }
  // Filter by city if specified
  if (city) {
    q = query(q, where("city", "==", city));
  }
  // Filter by price level (using price string length as indicator)
  if (price) {
    q = query(q, where("price", "==", price.length));
  }
  // Apply sorting: by average rating (default) or by number of reviews
  if (sort === "Rating" || !sort) {
    // Sort by average rating in descending order (highest first)
    q = query(q, orderBy("avgRating", "desc"));
  } else if (sort === "Review") {
    // Sort by number of ratings in descending order (most reviews first)
    q = query(q, orderBy("numRatings", "desc"));
  }
  return q;
}

// Retrieves restaurants from Firestore with optional filtering and sorting
// Parameters: db - Firestore database instance (defaults to imported db)
//             filters - Object containing filter options (category, city, price, sort)
// Returns: Array of restaurant objects with converted timestamps
export async function getRestaurants(db = db, filters = {}) {
  // Create base query for restaurants collection
  let q = query(collection(db, "restaurants"));

  // Apply any specified filters and sorting
  q = applyQueryFilters(q, filters);
  // Execute the query and get all matching documents
  const results = await getDocs(q);
  // Transform the results to include document ID and convert timestamps
  return results.docs.map((doc) => {
    return {
      id: doc.id,                    // Include the document ID
      ...doc.data(),                 // Spread all document data
      // Convert Firestore timestamp to JavaScript Date object
      // This is required because only plain objects can be passed to Client Components
      timestamp: doc.data().timestamp.toDate(),
    };
  });
}

// Sets up a real-time listener for restaurants with optional filtering
// This function will automatically call the callback whenever restaurant data changes
// Parameters: cb - Callback function to execute when data changes
//             filters - Object containing filter options (category, city, price, sort)
// Returns: Unsubscribe function to stop listening to changes
export function getRestaurantsSnapshot(cb, filters = {}) {
  // Validate that callback is a function
  if (typeof cb !== "function") {
    console.log("Error: The callback parameter is not a function");
    return;
  }

  // Create base query for restaurants collection
  let q = query(collection(db, "restaurants"));
  // Apply any specified filters and sorting
  q = applyQueryFilters(q, filters);

  // Set up real-time listener that triggers on any data changes
  return onSnapshot(q, (querySnapshot) => {
    // Transform the results to include document ID and convert timestamps
    const results = querySnapshot.docs.map((doc) => {
      return {
        id: doc.id,                    // Include the document ID
        ...doc.data(),                 // Spread all document data
        // Convert Firestore timestamp to JavaScript Date object
        // This is required because only plain objects can be passed to Client Components
        timestamp: doc.data().timestamp.toDate(),
      };
    });

    // Call the provided callback with the transformed results
    cb(results);
  });
}

// Retrieves a single restaurant by its ID
// Parameters: db - Firestore database instance
//             restaurantId (string) - ID of the restaurant to retrieve
// Returns: Restaurant object with converted timestamp, or undefined if not found
export async function getRestaurantById(db, restaurantId) {
  // Validate that restaurantId is provided
  if (!restaurantId) {
    console.log("Error: Invalid ID received: ", restaurantId);
    return;
  }
  // Create reference to the specific restaurant document
  const docRef = doc(db, "restaurants", restaurantId);
  // Fetch the document data
  const docSnap = await getDoc(docRef);
  // Return restaurant data with converted timestamp
  return {
    ...docSnap.data(),                 // Spread all document data
    timestamp: docSnap.data().timestamp.toDate(), // Convert timestamp to Date object
  };
}

// Placeholder function for real-time listening to a single restaurant by ID
// This function is currently not implemented (returns immediately)
// Parameters: restaurantId (string) - ID of the restaurant to listen to
//             cb - Callback function to execute when restaurant data changes
export function getRestaurantSnapshotById(restaurantId, cb) {
  // Function body is empty - implementation needed
  return;
}

// Retrieves all reviews/ratings for a specific restaurant
// Parameters: db - Firestore database instance
//             restaurantId (string) - ID of the restaurant to get reviews for
// Returns: Array of review objects sorted by timestamp (newest first)
export async function getReviewsByRestaurantId(db, restaurantId) {
  // Validate that restaurantId is provided
  if (!restaurantId) {
    console.log("Error: Invalid restaurantId received: ", restaurantId);
    return;
  }

  // Create query for the ratings subcollection of the specific restaurant
  // Order results by timestamp in descending order (newest reviews first)
  const q = query(
    collection(db, "restaurants", restaurantId, "ratings"),
    orderBy("timestamp", "desc")
  );

  // Execute the query and get all matching documents
  const results = await getDocs(q);
  // Transform the results to include document ID and convert timestamps
  return results.docs.map((doc) => {
    return {
      id: doc.id,                    // Include the document ID
      ...doc.data(),                 // Spread all document data
      // Convert Firestore timestamp to JavaScript Date object
      // This is required because only plain objects can be passed to Client Components
      timestamp: doc.data().timestamp.toDate(),
    };
  });
}

// Sets up a real-time listener for reviews of a specific restaurant
// This function will automatically call the callback whenever review data changes
// Parameters: restaurantId (string) - ID of the restaurant to listen for reviews
//             cb - Callback function to execute when review data changes
// Returns: Unsubscribe function to stop listening to changes
export function getReviewsSnapshotByRestaurantId(restaurantId, cb) {
  // Validate that restaurantId is provided
  if (!restaurantId) {
    console.log("Error: Invalid restaurantId received: ", restaurantId);
    return;
  }

  // Create query for the ratings subcollection of the specific restaurant
  // Order results by timestamp in descending order (newest reviews first)
  const q = query(
    collection(db, "restaurants", restaurantId, "ratings"),
    orderBy("timestamp", "desc")
  );
  // Set up real-time listener that triggers on any data changes
  return onSnapshot(q, (querySnapshot) => {
    // Transform the results to include document ID and convert timestamps
    const results = querySnapshot.docs.map((doc) => {
      return {
        id: doc.id,                    // Include the document ID
        ...doc.data(),                 // Spread all document data
        // Convert Firestore timestamp to JavaScript Date object
        // This is required because only plain objects can be passed to Client Components
        timestamp: doc.data().timestamp.toDate(),
      };
    });
    // Call the provided callback with the transformed results
    cb(results);
  });
}

// Populates the database with fake restaurant and review data for testing
// This function generates fake data and adds it to the Firestore database
// Returns: Promise that resolves when all data has been added
export async function addFakeRestaurantsAndReviews() {
  // Generate fake restaurant and review data
  const data = await generateFakeRestaurantsAndReviews();
  // Iterate through each restaurant and its associated reviews
  for (const { restaurantData, ratingsData } of data) {
    try {
      // Add the restaurant document to the restaurants collection
      const docRef = await addDoc(
        collection(db, "restaurants"),
        restaurantData
      );

      // Add each review/rating to the restaurant's ratings subcollection
      for (const ratingData of ratingsData) {
        await addDoc(
          collection(db, "restaurants", docRef.id, "ratings"),
          ratingData
        );
      }
    } catch (e) {
      // Handle any errors that occur during document creation
      console.log("There was an error adding the document");
      console.error("Error adding document: ", e);
    }
  }
}


