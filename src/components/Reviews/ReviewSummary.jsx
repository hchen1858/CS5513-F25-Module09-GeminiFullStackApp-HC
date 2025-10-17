// Import necessary dependencies for AI functionality and database operations
import { gemini20Flash, googleAI } from "@genkit-ai/googleai";  // Google AI Genkit components for Gemini integration
import { genkit } from "genkit";  // Core Genkit framework for AI operations
import { getReviewsByRestaurantId } from "@/src/lib/firebase/firestore.js";  // Function to fetch reviews from Firestore
import { getAuthenticatedAppForUser } from "@/src/lib/firebase/serverApp";  // Firebase server app authentication
import { getFirestore } from "firebase/firestore";  // Firestore database instance getter


/**
 * GeminiSummary() creates a one line summary of all reviews for a restaurant
 * Uses Google's Gemini AI to analyze and summarize restaurant reviews
 * @param {string} restaurantId - The unique identifier for the restaurant
 * @returns {JSX.Element} - React component displaying the AI-generated summary
 */
export async function GeminiSummary({ restaurantId }) {
  // Initialize Firebase server app with user authentication
  const { firebaseServerApp } = await getAuthenticatedAppForUser();
  
  // Fetch all reviews for the specified restaurant from Firestore database
  const reviews = await getReviewsByRestaurantId(
    getFirestore(firebaseServerApp),  // Get Firestore instance from authenticated app
    restaurantId  // Pass the restaurant ID to filter reviews
  );

  // Define separator character to distinguish between individual reviews in the prompt
  const reviewSeparator = "@";
  
  // Construct the AI prompt with all restaurant reviews
  // The prompt instructs Gemini to create a one-sentence summary of customer opinions
  const prompt = `
    Based on the following restaurant reviews, 
    where each review is separated by a '${reviewSeparator}' character, 
    create a one-sentence summary of what people think of the restaurant. 

    Here are the reviews: ${reviews.map((review) => review.text).join(reviewSeparator)}
  `;

  try {
    // Check if the required Gemini API key is configured in environment variables
    if (!process.env.GEMINI_API_KEY) {
      // Make sure GEMINI_API_KEY environment variable is set:
      // https://firebase.google.com/docs/genkit/get-started
      throw new Error(
        'GEMINI_API_KEY not set. Set it with "firebase apphosting:secrets:set GEMINI_API_KEY"'
      );
    }

    // Configure a Genkit instance with Google AI plugin and Gemini model
    const ai = genkit({
      plugins: [googleAI()],  // Enable Google AI integration
      model: gemini20Flash, // Set Gemini 2.0 Flash as the default AI model
    });
    
    // Generate AI summary using the constructed prompt
    const { text } = await ai.generate(prompt);

    // Return JSX component displaying the AI-generated summary
    return (
      <div className="restaurant__review_summary">
        <p>{text}</p>  {/* Display the AI-generated summary text */}
        <p>✨ Summarized with Gemini</p>  {/* Attribution to Gemini AI */}
      </div>
    );
  } catch (e) {
    // Handle any errors during AI processing or API calls
    console.error(e);
    return <p>Error summarizing reviews.</p>;  // Return error message to user
  }
}



/**
 * GeminiSummarySkeleton() provides a loading state component
 * Displays while the AI summary is being generated
 * @returns {JSX.Element} - React component showing loading state
 */
export function GeminiSummarySkeleton() {
  return (
    <div className="restaurant__review_summary">
      <p>✨ Summarizing reviews with Gemini...</p>  {/* Loading message with Gemini branding */}
    </div>
  );
}



