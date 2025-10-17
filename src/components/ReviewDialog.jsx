// Directive to indicate this component runs on the client side
"use client";

// This components handles the review dialog and uses a next.js feature known as Server Actions to handle the form submission

// Import React hooks for managing component lifecycle and references
import { useEffect, useLayoutEffect, useRef } from "react";
// Import the RatingPicker component for star rating selection
import RatingPicker from "@/src/components/RatingPicker.jsx";
// Import the server action function for handling form submission
import { handleReviewFormSubmission } from "@/src/app/actions.js";

// ReviewDialog component that renders a modal dialog for adding/editing reviews
const ReviewDialog = ({
  isOpen,        // Boolean prop to control dialog visibility
  handleClose,   // Function to close the dialog
  review,        // Review object containing current review data
  onChange,      // Function to handle review data changes
  userId,        // ID of the user creating the review
  id,            // ID of the restaurant being reviewed
}) => {
  // Create a ref to access the dialog DOM element
  const dialog = useRef();

  // Effect hook that manages dialog open/close state
  // dialogs only render their backdrop when called with `showModal`
  useLayoutEffect(() => {
    if (isOpen) {
      // Open the dialog modal when isOpen is true
      dialog.current.showModal();
    } else {
      // Close the dialog when isOpen is false
      dialog.current.close();
    }
  }, [isOpen, dialog]); // Re-run effect when isOpen or dialog ref changes

  // Event handler for clicking outside the modal to close it
  const handleClick = (e) => {
    // close if clicked outside the modal (on the backdrop)
    if (e.target === dialog.current) {
      handleClose();
    }
  };

  // Return the JSX for the review dialog component
  return (
    // HTML dialog element with ref and click handler for backdrop clicks
    <dialog ref={dialog} onMouseDown={handleClick}>
      {/* Form element that uses Next.js Server Actions for submission */}
      <form
        action={handleReviewFormSubmission}
        onSubmit={() => {
          // Close dialog after form submission
          handleClose();
        }}
      >
        {/* Dialog header with title */}
        <header>
          <h3>Add your review</h3>
        </header>
        {/* Main content area of the dialog */}
        <article>
          {/* Rating picker component for star rating selection */}
          <RatingPicker />

          {/* Text input for review content */}
          <p>
            <input
              type="text"
              name="text"
              id="review"
              placeholder="Write your thoughts here"
              required
              value={review.text}
              onChange={(e) => onChange(e.target.value, "text")}
            />
          </p>

          {/* Hidden inputs to pass restaurant and user IDs to the server action */}
          <input type="hidden" name="restaurantId" value={id} />
          <input type="hidden" name="userId" value={userId} />
        </article>
        {/* Dialog footer with action buttons */}
        <footer>
          <menu>
            {/* Cancel button that resets form and closes dialog */}
            <button
              autoFocus
              type="reset"
              onClick={handleClose}
              className="button--cancel"
            >
              Cancel
            </button>
            {/* Submit button to save the review */}
            <button type="submit" value="confirm" className="button--confirm">
              Submit
            </button>
          </menu>
        </footer>
      </form>
    </dialog>
  );
};

// Export the ReviewDialog component as the default export
export default ReviewDialog;




