// Import Firebase Storage functions for file operations
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

// Import the Firebase Storage instance from the client app configuration
import { storage } from "@/src/lib/firebase/clientApp";

// Import function to update restaurant image reference in Firestore database
import { updateRestaurantImageReference } from "@/src/lib/firebase/firestore";

// Updates existing restaurant image with image provided by function uploadImage()
export async function updateRestaurantImage(restaurantId, image) {
  try {
    // Validate that a restaurant ID was provided
    if (!restaurantId) {
      throw new Error("No restaurant ID has been provided.");
    }

    // Validate that a valid image file was provided with a name
    if (!image || !image.name) {
      throw new Error("A valid image has not been provided.");
    }

    // Upload the image to Firebase Storage and get the public URL
    const publicImageUrl = await uploadImage(restaurantId, image);
    // Update the restaurant document in Firestore with the new image URL
    await updateRestaurantImageReference(restaurantId, publicImageUrl);

    // Return the public URL of the uploaded image
    return publicImageUrl;
  } catch (error) {
    // Log any errors that occur during the image update process
    console.error("Error processing request:", error);
  }
}

// Uploads a user image to database
async function uploadImage(restaurantId, image) {
  // Create a file path in Firebase Storage using restaurant ID and image name
  const filePath = `images/${restaurantId}/${image.name}`;
  // Create a reference to the storage location for the image
  const newImageRef = ref(storage, filePath);
  // Upload the image file to Firebase Storage
  await uploadBytesResumable(newImageRef, image);

  // Get and return the public download URL for the uploaded image
  return await getDownloadURL(newImageRef);
}




