"use client"; // Directive to run this component on the client side in Next.js

// This components shows one individual restaurant
// It receives data from src/app/restaurant/[id]/page.jsx

// Import React hooks for state management and side effects
import { React, useState, useEffect, Suspense } from "react";
// Import Next.js dynamic import for code splitting and lazy loading
import dynamic from "next/dynamic";
// Import Firebase function to get real-time restaurant data by ID
import { getRestaurantSnapshotById } from "@/src/lib/firebase/firestore.js";
// Import custom hook to get current user information
import { useUser } from "@/src/lib/getUser";
// Import component to display restaurant details and information
import RestaurantDetails from "@/src/components/RestaurantDetails.jsx";
// Import function to upload and update restaurant images in Firebase storage
import { updateRestaurantImage } from "@/src/lib/firebase/storage.js";

// Dynamically import ReviewDialog component for code splitting (lazy loading)
// This reduces initial bundle size by loading the dialog only when needed
const ReviewDialog = dynamic(() => import("@/src/components/ReviewDialog.jsx"));

// Main Restaurant component that displays individual restaurant information
// and handles user interactions like reviews and image uploads
export default function Restaurant({
  id,                    // Restaurant ID from URL parameter
  initialRestaurant,     // Initial restaurant data passed from parent component
  initialUserId,         // Initial user ID (fallback if user not authenticated)
  children,              // Child components to render within RestaurantDetails
}) {
  // State to store current restaurant data, initialized with data from parent
  const [restaurantDetails, setRestaurantDetails] = useState(initialRestaurant);
  // State to control whether the review dialog is open or closed
  const [isOpen, setIsOpen] = useState(false);

  // Get current user ID from authentication context or use fallback
  // The only reason this component needs to know the user ID is to associate a review with the user, and to know whether to show the review dialog
  const userId = useUser()?.uid || initialUserId;
  // State to manage the current review being written (rating and text)
  const [review, setReview] = useState({
    rating: 0,    // Numeric rating (0-5 stars)
    text: "",     // Review text content
  });

  // Handler function to update review state when user types or changes rating
  // Takes the new value and field name (rating or text) and updates the review state
  const onChange = (value, name) => {
    setReview({ ...review, [name]: value });
  };

  // Async function to handle restaurant image upload
  // Takes a file input target, uploads the image to Firebase storage, and updates restaurant data
  async function handleRestaurantImage(target) {
    // Extract the first file from the file input
    const image = target.files ? target.files[0] : null;
    // Exit early if no file was selected
    if (!image) {
      return;
    }

    // Upload image to Firebase storage and get back the public URL
    const imageURL = await updateRestaurantImage(id, image);
    // Update restaurant details state with the new image URL
    setRestaurantDetails({ ...restaurantDetails, photo: imageURL });
  }

  // Handler to close the review dialog and reset review form
  const handleClose = () => {
    setIsOpen(false);                    // Close the dialog
    setReview({ rating: 0, text: "" });  // Reset review form to empty state
  };

  // Effect hook to set up real-time listener for restaurant data changes
  // Listens for updates to the restaurant document in Firebase and updates local state
  useEffect(() => {
    // Returns a cleanup function that unsubscribes from the listener when component unmounts
    return getRestaurantSnapshotById(id, (data) => {
      setRestaurantDetails(data);  // Update restaurant data when changes are detected
    });
  }, [id]);  // Re-run effect when restaurant ID changes

  // Main component render - returns JSX with restaurant details and review dialog
  return (
    <>
      {/* Main restaurant display component that shows restaurant information */}
      <RestaurantDetails
        restaurant={restaurantDetails}           // Pass current restaurant data
        userId={userId}                          // Pass user ID for authentication checks
        handleRestaurantImage={handleRestaurantImage}  // Pass image upload handler
        setIsOpen={setIsOpen}                    // Pass function to open review dialog
        isOpen={isOpen}                          // Pass current dialog state
      >
        {children}  {/* Render any child components passed from parent */}
      </RestaurantDetails>
      
      {/* Conditionally render review dialog only if user is authenticated */}
      {userId && (
        <Suspense fallback={<p>Loading...</p>}>  {/* Show loading while dialog loads */}
          <ReviewDialog
            isOpen={isOpen}                      // Control dialog visibility
            handleClose={handleClose}            // Pass function to close dialog
            review={review}                      // Pass current review data
            onChange={onChange}                  // Pass function to update review
            userId={userId}                      // Pass user ID for review submission
            id={id}                              // Pass restaurant ID for review association
          />
        </Suspense>
      )}
    </>
  );
}



