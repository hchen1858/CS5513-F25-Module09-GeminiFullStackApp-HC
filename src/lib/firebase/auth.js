// Import Firebase authentication functions and providers
// GoogleAuthProvider: Creates a Google OAuth provider for authentication
// signInWithPopup: Opens a popup window for user authentication
// onAuthStateChanged: Listens for changes in user authentication state
// onIdTokenChanged: Listens for changes in user ID token (for token refresh)
import {
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged as _onAuthStateChanged,
  onIdTokenChanged as _onIdTokenChanged,
} from "firebase/auth";

// Import the Firebase auth instance from the client app configuration
import { auth } from "@/src/lib/firebase/clientApp";

// Wrapper function for Firebase's onAuthStateChanged listener
// This function monitors when users sign in or out of the application
// cb: callback function that receives the current user object (null if signed out)
export function onAuthStateChanged(cb) {
  return _onAuthStateChanged(auth, cb);
}

// Wrapper function for Firebase's onIdTokenChanged listener
// This function monitors when the user's ID token changes (e.g., token refresh)
// cb: callback function that receives the current user object with updated token
export function onIdTokenChanged(cb) {
  return _onIdTokenChanged(auth, cb);
}

// Function to authenticate users using Google OAuth
// Creates a Google provider and opens a popup for user authentication
export async function signInWithGoogle() {
  // Create a new Google authentication provider instance
  const provider = new GoogleAuthProvider();

  try {
    // Open a popup window for Google authentication
    // This will redirect user to Google's OAuth consent screen
    await signInWithPopup(auth, provider);    
  } catch (error) {
    // Log any authentication errors to the console
    console.error("Error signing in with Google", error);
  }
}

// Function to sign out the currently authenticated user
// Removes the user's authentication state from the Firebase auth instance
export async function signOut() {
  try {
    // Sign out the current user and clear their authentication state
    return auth.signOut();
  } catch (error) {
    // Log any sign-out errors to the console
    console.error("Error signing out with Google", error);
  }
}


