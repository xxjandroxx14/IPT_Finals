// ADDED: "times" is now a list of showtimes per movie (replaced the old single "time")
const onAir = [
  { title: "GTA 6", rating: "R-18", cinema: "Cinema 1", poster: "GTA6.jpg", times: ["1:00 PM", "3:45 PM"] },
  { title: "Red Dead Redemption II", rating: "R-18", cinema: "Cinema 2", poster: "RedDeadRedemptionII.jpg", times: ["2:00 PM", "5:00 PM", "8:15 PM"] }
];
const Seats = {
  A1: "Premium", A2: "Premium", A3: "Premium", A4: "Premium",
  A5: "Premium", A6: "Premium", A7: "Premium", A8: "Premium",
  B1: "Premium", B2: "Premium", B3: "Premium", B4: "Premium",
  B5: "Premium", B6: "Premium", B7: "Premium", B8: "Premium",
  C1: "Regular", C2: "Regular", C3: "Regular", C4: "Regular",
  C5: "Regular", C6: "Regular", C7: "Regular", C8: "Regular",
  D1: "Regular", D2: "Regular", D3: "Regular", D4: "Regular",
  D5: "Regular", D6: "Regular", D7: "Regular", D8: "Regular",
  E1: "Regular", E2: "Regular", E3: "Regular", E4: "Regular",
  E5: "Regular", E6: "Regular", E7: "Regular", E8: "Regular",
};

const RATES = { Premium: 450, Regular: 280 };
const studentDiscount = 0.20;
const PERCENT = 100;
const CURRENCY = "₱";
const DECIMALS = 2;
const REFERENCE = "CN";
const usersDigits = 3;
const userCounts = 1;
const mobileDigits = 11;
const setMovie = 1;
const chooseSeats = 2;
const selectTickets = 3;
const seeInfo = 4;
const statActive = "Active";
const statCancelled = "Cancelled";

const bookings = [];
let chosenScreening = 0;
let chosenSeat = "";
// ADDED: remembers which showtime the user clicked
let chosenTime = "";
let studentRate = false;

const seatClass = id => Seats[id];
const basePrice = () => RATES[seatClass(chosenSeat)];
const discount = () => studentRate ? basePrice() * studentDiscount : 0;
const totalPrice = () => basePrice() - discount();
const activeBookings = () => bookings.filter(b => b.status === statActive);
const totalSales = () => activeBookings().reduce((sum, b) => sum + b.price, 0);
// CHANGED: a seat is only taken for the same movie AND the same showtime (added b.time === chosenTime)
const isTaken = seat => bookings.some(b => b.screening === chosenScreening && b.time === chosenTime && b.seat === seat && b.status === statActive);
const makeRef = () => REFERENCE + "-" + String(bookings.length + userCounts).padStart(usersDigits, "0");

function validateBooking(first, last, email, mobile) {
  if (isTaken(chosenSeat)) return "Seat " + chosenSeat + " na booked na ngani . pili ka nang ibang uupuan!!.";
  if (!first || !last) return "Please enter your first name  at apelyedo ng tatay mo.";
  if (!email.includes("@") || !email.includes(".")) return "Please enter a valid email address.";
  if (!/^\d+$/.test(mobile) || mobile.length !== mobileDigits) return "Please enter a valid " + mobileDigits + "-digit mobile number.";
  return "";
}

function addBooking(first, last) {
  const booking = {
    ref: makeRef(), name: first + " " + last, screening: chosenScreening,
    movie: onAir[chosenScreening].title, time: chosenTime, // CHANGED: saves the chosen showtime
    seat: chosenSeat, type: seatClass(chosenSeat), student: studentRate,
    price: totalPrice(), status: statActive
  };
  bookings.push(booking);
  return booking;
}

function cancelByRef(ref) {
  const booking = bookings.find(x => x.ref === ref);
  booking.status = statCancelled;
  return booking;
}

function drawMessage(id, text, kind) {
  document.getElementById(id).textContent = text;
  document.getElementById(id).className = kind;
}

function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text || "";
  return el;
}

function showStep(n) {
  for (let i = setMovie; i <= seeInfo; i++) {
    document.getElementById("step" + i).style.display = i === n ? "block" : "none";
  }
  drawMessage("seatMessage", "", "");
  drawMessage("detailsMessage", "", "");
  if (n === setMovie) drawMovies();
  if (n === chooseSeats) drawSeats();
  if (n === selectTickets) drawTickets();
  if (n === seeInfo) drawSummary();
  updateInfo();
  window.scrollTo(0, 0);
}

function updateInfo() {
  const s = onAir[chosenScreening];
  const thumb = makeEl("img", "thumb");
  thumb.src = s.poster;
  thumb.alt = s.title + " poster";
  const top = makeEl("div", "info-top", s.title + " ");
  top.append(makeEl("span", "badge", s.rating));
  const grid = makeEl("div", "info-grid");
  [["Cinema", s.cinema], ["Showtime", chosenTime || "-"] /* CHANGED: shows the chosen showtime */, ["Seats", chosenSeat || "-"]].forEach(([label, value]) => {
    const cell = makeEl("div", "");
    cell.append(makeEl("b", "", label), makeEl("span", "", value));
    grid.append(cell);
  });
  const details = makeEl("div", "");
  details.append(top, grid);
  const info = makeEl("div", "info");
  info.append(thumb, details);
  ["info2", "info3", "info4"].forEach(id => {
    document.getElementById(id).textContent = "";
    document.getElementById(id).append(info.cloneNode(true));
  });
}

function drawMovies() {
  document.getElementById("movieList").textContent = "";
  onAir.forEach((s, i) => {
    const poster = makeEl("img", "poster-img");
    poster.src = s.poster;
    poster.alt = s.title + " poster";
    const heading = makeEl("h3", "", s.title + " ");
    heading.append(makeEl("span", "badge", s.rating));
    // ADDED: loop that draws one time button for each showtime of the movie
    const times = makeEl("div", "times");
    s.times.forEach(t => {
      const button = makeEl("button", "time-btn");
      button.setAttribute("onclick", "chooseScreening(" + i + ", '" + t + "')");
      button.append(makeEl("b", "", t), makeEl("span", "", s.cinema));
      times.append(button);
    });
    const body = makeEl("div", "");
    body.append(heading, makeEl("p", "small-title", s.cinema), times);
    const card = makeEl("div", "movie-card");
    card.append(poster, body);
    document.getElementById("movieList").append(card);
  });
}

function drawSeats() {
  document.getElementById("screenName").textContent = onAir[chosenScreening].cinema;
  document.getElementById("seatMap").textContent = "";
  let rowBox = null;
  let currentRow = "";
  Object.entries(Seats).forEach(([id, type]) => {
    if (id.charAt(0) !== currentRow) {
      currentRow = id.charAt(0);
      rowBox = makeEl("div", "");
      rowBox.append(makeEl("span", "row-label", currentRow));
      document.getElementById("seatMap").append(rowBox);
    }
    const seat = makeEl("button", "seat " + type.toLowerCase(), id);
    seat.setAttribute("onclick", "pickSeat('" + id + "')");
    if (isTaken(id)) seat.classList.add("taken");
    else if (id === chosenSeat) seat.classList.add("picked");
    seat.title = id + " · " + type + " · " + CURRENCY + RATES[type].toFixed(DECIMALS);
    rowBox.append(seat);
  });
}

function drawPrices(priceId, discountId, totalId) {
  document.getElementById(priceId).textContent = CURRENCY + basePrice().toFixed(DECIMALS);
  document.getElementById(discountId).textContent = "−" + CURRENCY + discount().toFixed(DECIMALS);
  document.getElementById(totalId).textContent = CURRENCY + totalPrice().toFixed(DECIMALS);
}

function drawTickets() {
  document.getElementById("studentId").checked = studentRate;
  document.getElementById("ticketType").textContent = seatClass(chosenSeat);
  drawPrices("ticketPrice", "discount", "total3");
}

function drawSummary() {
  document.getElementById("orderClass").textContent = seatClass(chosenSeat) + (studentRate ? " (student rate)" : "");
  drawPrices("orderPrice", "orderDiscount", "orderTotal");
}

function drawBookings() {
  document.getElementById("bookingList").textContent = "";
  bookings.forEach(b => {
    const row = makeEl("tr", b.status === statCancelled ? "cancelled" : "");
    [b.ref, b.name, b.movie, b.time, b.seat, b.type + (b.student ? " (student)" : ""),
      CURRENCY + b.price.toFixed(DECIMALS), b.status].forEach(text => row.append(makeEl("td", "", text)));
    const cancel = makeEl("button", "cancel", "Cancel");
    cancel.setAttribute("onclick", "cancelBooking('" + b.ref + "')");
    cancel.disabled = b.status === statCancelled;
    const actionCell = makeEl("td", "");
    actionCell.append(cancel);
    row.append(actionCell);
    document.getElementById("bookingList").append(row);
  });
  document.getElementById("count").textContent = activeBookings().length;
  document.getElementById("totalSales").textContent = CURRENCY + totalSales().toFixed(DECIMALS);
  document.getElementById("bookingTable").style.display = bookings.length === 0 ? "none" : "table";
  document.getElementById("emptyText").style.display = bookings.length === 0 ? "block" : "none";
}

// CHANGED: now also receives the clicked showtime and saves it in chosenTime
function chooseScreening(index, time) {
  chosenScreening = Number(index);
  chosenTime = time;
  chosenSeat = "";
  studentRate = false;
  showStep(chooseSeats);
}

function pickSeat(id) {
  if (isTaken(id)) {
    drawMessage("seatMessage", "Seat " + id + " is already booked for this screening. Choose another seat.", "error");
    return;
  }
  chosenSeat = id;
  drawMessage("seatMessage", "", "");
  drawSeats();
  updateInfo();
}

function goTickets() {
  if (!chosenSeat) {
    drawMessage("seatMessage", "Please choose a seat first.", "error");
    return;
  }
  showStep(selectTickets);
}

function setStudentRate() {
  studentRate = document.getElementById("studentId").checked;
  drawTickets();
}

function confirmBooking() {
  const first = document.getElementById("firstName").value.trim();
  const last = document.getElementById("lastName").value.trim();
  const error = validateBooking(first, last, document.getElementById("email").value.trim(), document.getElementById("mobile").value.trim());
  if (error) {
    drawMessage("detailsMessage", error, "error");
    return;
  }
  const booking = addBooking(first, last);
  drawMessage("bookingMessage", "Booked seat " + booking.seat + " for " + booking.name + ". Reference: " + booking.ref, "success");
  ["firstName", "lastName", "email", "mobile"].forEach(id => { document.getElementById(id).value = ""; });
  chosenSeat = "";
  studentRate = false;
  showStep(setMovie);
  drawBookings();
  document.getElementById("bookings").scrollIntoView();
}

function cancelBooking(ref) {
  const booking = cancelByRef(ref);
  drawMessage("bookingMessage", "Cancelled " + booking.ref + ". Seat " + booking.seat + " is available again.", "success");
  drawBookings();
  if (document.getElementById("step2").style.display === "block") drawSeats();
}

document.getElementById("discountText").textContent = studentDiscount * PERCENT + "%";
showStep(setMovie);
drawBookings();