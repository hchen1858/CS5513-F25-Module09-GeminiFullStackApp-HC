// Enable client-side rendering for this component
"use client";
// Import React hooks and Next.js Link component
import React, { useEffect } from "react";
import Link from "next/link";
// Import Firebase authentication functions
import {
  signInWithGoogle,
  signOut,
  onIdTokenChanged,
} from "@/src/lib/firebase/auth.js";
// Import function to add sample data to Firestore
import { addFakeRestaurantsAndReviews } from "@/src/lib/firebase/firestore.js";
// Import cookie management utilities
import { setCookie, deleteCookie } from "cookies-next";

// Custom hook to manage user session state and authentication tokens
function useUserSession(initialUser) {
  // Set up listener for authentication state changes
  useEffect(() => {
    // Listen for Firebase authentication token changes
    return onIdTokenChanged(async (user) => {
      // If user is authenticated, store their ID token in a cookie
      if (user) {
        const idToken = await user.getIdToken();
        await setCookie("__session", idToken);
      } else {
        // If user is not authenticated, remove the session cookie
        await deleteCookie("__session");
      }
      // Prevent unnecessary reloads if the user hasn't actually changed
      if (initialUser?.uid === user?.uid) {
        return;
      }
      // Reload the page to update the UI with new authentication state
      window.location.reload();
    });
  }, [initialUser]);

  // Return the current user object
  return initialUser;
}

// Main Header component that displays navigation and user authentication controls
export default function Header({ initialUser }) {
  // Get current user session using the custom hook
  const user = useUserSession(initialUser);

  // Handler function for user sign out action
  const handleSignOut = (event) => {
    event.preventDefault();
    signOut();
  };

  // Handler function for user sign in action
  const handleSignIn = (event) => {
    event.preventDefault();
    signInWithGoogle();
  };

  return (
    <header>
      {/* Logo and site title that links to home page */}
      <Link href="/" className="logo">
        <img src="/friendly-eats.svg" alt="FriendlyEats" />
        Friendly Eats
      </Link>
      {/* Conditional rendering based on user authentication status */}
      {user ? (
        <>
          {/* User profile section for authenticated users */}
          <div className="profile">
            {/* Display user profile image and name */}
            <p>
              <img
                className="profileImage"
                src={user.photoURL || "/profile.svg"}
                alt={user.email}
              />
              {user.displayName}
            </p>

            {/* Dropdown menu for authenticated user actions */}
            <div className="menu">
              ...
              <ul>
                {/* Display user's display name in menu */}
                <li>{user.displayName}</li>

                {/* Option to add sample restaurant data for testing */}
                <li>
                  <a href="#" onClick={addFakeRestaurantsAndReviews}>
                    Add sample restaurants
                  </a>
                </li>

                {/* Sign out option */}
                <li>
                  <a href="#" onClick={handleSignOut}>
                    Sign Out
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </>
      ) : (
        /* Sign in section for unauthenticated users */
        <div className="profile">
          <a href="#" onClick={handleSignIn}>
            <img src="/profile.svg" alt="A placeholder user image" />
            Sign In with Google
          </a>
        </div>
      )}
    </header>
  );
}




