'use client';

import { useState } from "react";
import { createBooking } from "@/lib/actions/booking.action";
import posthog from "posthog-js";

const BookEvent = ({ eventId, slug }: { eventId: string; slug: string }) => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');

        const { success, error } = await createBooking({ eventId, email });

        if (success) {
            setSubmitted(true);
            posthog.capture('event_booked', { eventId, slug, email });
        } else {
            const message =
                error ?? 'Could not complete your booking. Please check your email and try again.';
            const err = new Error(message);
            setErrorMessage(message);
            console.error(err.message);
            posthog.captureException(err);
        }
    };

    return (
        <div id="book-event">
            {submitted ? (
                <p className="text-sm">Thank you for signing up!</p>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            id="email"
                            required
                            placeholder="Enter your email address"
                        />
                    </div>

                    {errorMessage && (
                        <p className="text-sm text-red-400">{errorMessage}</p>
                    )}

                    <button type="submit" className="button-submit">Submit</button>
                </form>
            )}
        </div>
    );
};
export default BookEvent;