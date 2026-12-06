Gabriel G. Ferrera
Gigson Aquino
BSIT-3B
Case-2

My availability check is a function called isTaken, and it decides whether a seat can still be booked. 
It looks through the bookings array and returns true only when it finds an active booking for the same seat 
in the same screening that's currently selected. Since it compares the screening too, the same seatcan still 
be booked for a different movie. Cancelled bookings never get deleted, only marked with a new status, so the 
check skips over them and the seat opens up again. The seat map uses isTaken to mark taken seats and block
 clicks on them, and validateBooking runs the check once more before saving, so a seat can't end up double-booked.