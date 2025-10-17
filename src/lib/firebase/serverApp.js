// Lines 1-3: Server-only code enforcement
// enforces that this code can only be called on the server
// https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns#keeping-server-only-code-out-of-the-client-environment
import "server-only";

// Lines 5-6: Import Next.js cookies utility and Firebase app initialization functions
import { cookies } from "next/headers";
import { initializeServerApp, initializeApp } from "firebase/app";

// Line 8: Import Firebase Authentication module
import { getAuth } from "firebase/auth";

// Lines 10-12: Function documentation and declaration
// Returns an authenticated client SDK instance for use in Server Side Rendering
// and Static Site Generation
export async function getAuthenticatedAppForUser() {
  // Line 13: Extract authentication token from HTTP cookies
  // Gets the session cookie value which contains the Firebase auth ID token
  const authIdToken = (await cookies()).get("__session")?.value;

  // Lines 15-24: Initialize Firebase Server App with authentication
  // Firebase Server App is a new feature in the JS SDK that allows you to
  // instantiate the SDK with credentials retrieved from the client & has
  // other affordances for use in server environments.
  const firebaseServerApp = initializeServerApp(
    // https://github.com/firebase/firebase-js-sdk/issues/8863#issuecomment-2751401913
    initializeApp(), // Initialize base Firebase app
    {
      authIdToken, // Pass the authentication token for server-side auth
    }
  );

  // Line 26: Get Firebase Auth instance from the server app
  const auth = getAuth(firebaseServerApp);
  
  // Line 27: Wait for authentication state to be ready
  // Ensures auth is fully initialized before proceeding
  await auth.authStateReady();

  // Line 29: Return both the server app and current user for use in server components
  return { firebaseServerApp, currentUser: auth.currentUser };
}


