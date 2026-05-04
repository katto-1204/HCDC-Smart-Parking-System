# Features

This document outlines the detailed features and functionality for each user role within the HCDC Smart Parking System.

---

## Student/Faculty Features

*   **User Authentication**
    *   Users can register for a new account.
    *   Users can log in securely with their credentials.
    *   Session management to keep users logged in.
*   **Profile Management**
    *   Users can view and manage their personal information.
*   **Parking Area Information**
    *   Users can browse a list of available parking areas on campus.
    *   Users can view details for each area, such as location and capacity.
*   **Rate Viewing**
    *   Users can view the current parking rates for different durations.
*   **Parking Reservation (Booking)**
    *   Users can select a parking area, date, and time to book a spot.
    *   The system confirms the booking and reserves the spot.
*   **Booking Management**
    *   Users can view a list of their upcoming and past bookings.
    *   Each booking has a status (e.g., Active, Completed, Canceled).
*   **QR Code Generation**
    *   A unique, scannable QR code is generated for each active booking.
    *   The QR code is accessible from the "My Bookings" page.

---

## Guard Features

*   **Secure Login**
    *   Guards have a dedicated login to access the scanner interface.
*   **QR Code Scanner**
    *   Guards can use a device's camera to scan a user's booking QR code.
    *   The interface provides clear visual feedback for a valid or invalid scan.
*   **Booking Validation**
    *   Upon a successful scan, the system validates the booking in real-time.
    *   The guard's interface displays key booking details (e.g., User Name, Booking Time) to verify the driver's identity.
    *   The system logs the entry/exit time.

---

## Admin Features

*   **Secure Login**
    *   Admins have a dedicated login to access the admin dashboard.
*   **Admin Dashboard**
    *   Displays key analytics: current occupancy, daily/weekly revenue, peak hours, and recent bookings.
*   **Pricing Management**
    *   Admins can create, update, and delete parking rate tiers.
*   **User Management (Future)**
    *   Admins can view a list of all registered users.
    *   Admins can manage user roles and permissions.
*   **Parking Area Management (Future)**
    *   Admins can add, edit, or remove parking areas from the system.

---

# System and User Flow

## Booking Flow (Student/Faculty)
1.  **Login:** User opens the app and logs into their account.
2.  **View Areas:** User navigates to the "Parking Areas" page to see available options.
3.  **Select & Book:** User selects an area and proceeds to the "Book" page, where they choose a date and time.
4.  **Confirmation:** The system confirms the booking and generates a unique QR code.
5.  **Access QR Code:** The user can find the QR code on the "My Bookings" page.

## Parking Entry/Exit Flow (Guard & Driver)
1.  **Arrival:** The driver arrives at the parking entrance.
2.  **Present QR:** The driver presents their booking QR code to the guard.
3.  **Scan:** The guard uses the Guard Scanner interface to scan the QR code.
4.  **Validation:**
    *   **Success:** The system validates the booking, displays a success message with user details, and logs the entry time. The guard allows the vehicle to enter.
    *   **Failure:** The system displays an error message (e.g., "Invalid Code," "Booking Not Found"). The guard denies entry.
5.  **Exit:** The process is repeated at the exit to log the departure time.

## Admin Management Flow
1.  **Login:** Admin logs into the dedicated admin portal.
2.  **View Dashboard:** Admin reviews system analytics on the main dashboard.
3.  **Update Pricing:** Admin navigates to the "Pricing" section to adjust rates as needed.
4.  **Monitor Activity:** Admin monitors real-time bookings and system status.
