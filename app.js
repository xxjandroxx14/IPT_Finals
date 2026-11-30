// ----- change the movies, times, seats and prices here -----
var movies = [
  {
    title: "GTA 6",
    rating: "R-18",
    cinema: "Cinema 1",
    poster: "GTA6.jpg",
    times: ["1:00 PM", "3:45 PM", "6:25 PM", "9:00 PM"]
  },
  {
    title: "Red Dead Redemption II",
    rating: "R-18",
    cinema: "Cinema 2",
    poster: "RedDeadRedemptionII.jpg",
    times: ["12:30 PM", "5:00 PM", "8:15 PM"]
  }
];
var rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
var seatsPerRow = 10;
var rates = { Regular: 280, Student: 230, VIP: 450 };
var bookingFee = 25;

// all the bookings are saved in this list
var bookings = [];

// what the person chose so far
var chosenMovie = 0;
var chosenTime = "";
var chosenSeat = "";
var chosenClass = "Regular";


// ----- small helper functions -----
function get(id) {
  return document.getElementById(id);
}

function money(n) {
  return "\u20B1" + n.toFixed(2);
}

// copy one of the <template> parts from index.html
function copyTemplate(id) {
  return get(id).content.firstElementChild.cloneNode(true);
}

// put text inside the part with the given class
function setText(box, className, text) {
  box.querySelector("." + className).textContent = text;
}

// make a button run a function with its own values
function onClick(button, action, a, b) {
  button.onclick = function () {
    action(a, b);
  };
}

// show a message, kind is "error" or "success"
function setMessage(id, text, kind) {
  get(id).textContent = text;
  get(id).className = kind;
}

// the showing is the movie + the time, for example "GTA 6 6:25 PM"
function getShowing() {
  return movies[chosenMovie].title + " " + chosenTime;
}

// a seat is taken if there is already a booking
// with the same showing and the same seat
function isTaken(showing, seat) {
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].showing === showing && bookings[i].seat === seat) {
      return true;
    }
  }
  return false;
}


// ----- steps -----
function showStep(n) {
  for (var i = 1; i <= 4; i++) {
    get("step" + i).style.display = (i === n) ? "block" : "none";
  }
  if (n === 1) { drawMovies(); }
  if (n === 2) { drawSeats(); }
  if (n === 3) { drawTickets(); }
  if (n === 4) { drawSummary(); }
  updateInfo();
  window.scrollTo(0, 0);
}

// the box with the movie details on top of steps 2, 3 and 4
function updateInfo() {
  var movie = movies[chosenMovie];
  var ids = ["info2", "info3", "info4"];

  for (var i = 0; i < ids.length; i++) {
    var box = get(ids[i]);
    var info = copyTemplate("infoTemplate");
    var thumb = info.querySelector(".thumb");
    thumb.src = movie.poster;
    thumb.alt = movie.title + " poster";
    setText(info, "movieTitle", movie.title);
    setText(info, "movieRating", movie.rating);
    setText(info, "cinemaText", movie.cinema);
    setText(info, "timeText", chosenTime === "" ? "-" : chosenTime);
    setText(info, "seatText", chosenSeat === "" ? "-" : chosenSeat);
    box.textContent = "";
    box.appendChild(info);
  }
}


// ----- step 1 -----
function drawMovies() {
  get("movieList").textContent = "";

  for (var m = 0; m < movies.length; m++) {
    var movie = movies[m];
    var card = copyTemplate("movieTemplate");
    var poster = card.querySelector(".poster-img");
    poster.src = movie.poster;
    poster.alt = movie.title + " poster";
    setText(card, "movieTitle", movie.title);
    setText(card, "movieRating", movie.rating);
    setText(card, "cinemaText", "Today, " + movie.cinema);

    for (var t = 0; t < movie.times.length; t++) {
      var button = copyTemplate("timeTemplate");
      setText(button, "timeText", movie.times[t]);
      setText(button, "cinemaText", movie.cinema);
      onClick(button, pickTime, m, t);
      card.querySelector(".times").appendChild(button);
    }

    get("movieList").appendChild(card);
  }
}

function pickTime(m, t) {
  chosenMovie = m;
  chosenTime = movies[m].times[t];
  chosenSeat = "";
  setMessage("seatMessage", "", "");
  showStep(2);
}


// ----- step 2 -----
function drawSeats() {
  get("screenName").textContent = movies[chosenMovie].cinema;
  get("seatMap").textContent = "";

  for (var r = 0; r < rows.length; r++) {
    var rowBox = copyTemplate("rowTemplate");
    setText(rowBox, "row-label", rows[r]);

    for (var s = 1; s <= seatsPerRow; s++) {
      var id = rows[r] + s;
      var seat = copyTemplate("seatTemplate");
      var taken = isTaken(getShowing(), id);

      if (taken) {
        seat.classList.add("taken");
      } else if (id === chosenSeat) {
        seat.classList.add("picked");
      }
      if (s === 5) {
        seat.classList.add("aisle");
      }

      // screen readers: say which seat this is and whether it is free
      seat.setAttribute("aria-label", "Seat " + id + (taken ? ", unavailable" : ""));
      seat.title = id;

      onClick(seat, pickSeat, id);
      rowBox.appendChild(seat);
    }

    get("seatMap").appendChild(rowBox);
  }
}

function pickSeat(id) {
  // refuse the booking if the seat is already taken
  if (isTaken(getShowing(), id)) {
    setMessage("seatMessage", "Seat " + id + " is already booked for " + getShowing() + ". Choose another seat.", "error");
    return;
  }
  chosenSeat = id;
  setMessage("seatMessage", "", "");
  drawSeats();
  updateInfo();
}

function goTickets() {
  if (chosenSeat === "") {
    setMessage("seatMessage", "Please choose a seat first.", "error");
    return;
  }
  showStep(3);
}


// ----- step 3 -----
function pickClass(type) {
  chosenClass = type;
  drawTickets();
}

function drawTickets() {
  get("ticketList").textContent = "";

  for (var type in rates) {
    var row = copyTemplate("ticketTemplate");
    setText(row, "typeText", type);
    setText(row, "priceText", money(rates[type]));
    setText(row, "feeText", money(bookingFee));

    var radio = row.querySelector("input");
    radio.checked = (type === chosenClass);
    radio.setAttribute("aria-label", type + " ticket");
    onClick(radio, pickClass, type);

    get("ticketList").appendChild(row);
  }

  get("subtotal").textContent = money(rates[chosenClass]);
  get("fee").textContent = money(bookingFee);
  get("total3").textContent = money(rates[chosenClass] + bookingFee);
}


// ----- step 4 -----
function drawSummary() {
  get("orderClass").textContent = chosenClass;
  get("orderPrice").textContent = money(rates[chosenClass]);
  get("orderFee").textContent = money(bookingFee);
  get("orderTotal").textContent = money(rates[chosenClass] + bookingFee);
}

function confirmBooking() {
  var first = get("firstName").value.trim();
  var last = get("lastName").value.trim();
  var email = get("email").value.trim();
  var mobile = get("mobile").value.trim();

  if (first === "" || last === "") {
    setMessage("detailsMessage", "Please enter your first and last name.", "error");
    return;
  }
  // something@something.something, no spaces
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setMessage("detailsMessage", "Please enter a valid email address.", "error");
    return;
  }
  // digits, spaces, dashes, + and brackets; at least 7 digits
  if (!/^[0-9+()\-\s]+$/.test(mobile) || mobile.replace(/\D/g, "").length < 7) {
    setMessage("detailsMessage", "Please enter a valid mobile number.", "error");
    return;
  }

  // check again before saving
  if (isTaken(getShowing(), chosenSeat)) {
    setMessage("detailsMessage", "Seat " + chosenSeat + " is already booked for " + getShowing() + ". Go back and choose another seat.", "error");
    return;
  }

  bookings.push({
    name: first + " " + last,
    movie: movies[chosenMovie].title,
    time: chosenTime,
    showing: getShowing(),
    seat: chosenSeat,
    type: chosenClass,
    price: rates[chosenClass] + bookingFee
  });

  setMessage("bookingMessage", "Booked seat " + chosenSeat + " for " + first + " " + last + " at " + getShowing() + ".", "success");
  setMessage("detailsMessage", "", "");
  get("firstName").value = "";
  get("lastName").value = "";
  get("email").value = "";
  get("mobile").value = "";
  chosenSeat = "";
  chosenClass = "Regular";

  showStep(1);
  drawBookings();
  get("bookings").scrollIntoView();
}


// ----- bookings list -----
function drawBookings() {
  get("bookingList").textContent = "";
  var total = 0;

  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    total += b.price;

    var row = copyTemplate("bookingTemplate");
    setText(row, "bName", b.name);
    setText(row, "bMovie", b.movie);
    setText(row, "bTime", b.time);
    setText(row, "bSeat", b.seat);
    setText(row, "bClass", b.type);
    setText(row, "bPrice", money(b.price));
    onClick(row.querySelector(".cancel"), cancelBooking, i);

    get("bookingList").appendChild(row);
  }

  get("count").textContent = bookings.length;
  get("totalSales").textContent = money(total);

  var empty = bookings.length === 0;
  get("bookingTable").style.display = empty ? "none" : "table";
  get("emptyText").style.display = empty ? "block" : "none";
}

function cancelBooking(i) {
  var b = bookings[i];
  bookings.splice(i, 1);
  setMessage("bookingMessage", "Cancelled seat " + b.seat + " for " + b.showing + ". It is free again.", "success");
  drawBookings();

  // if the seat map is open, refresh it so the freed seat shows as available
  if (get("step2").style.display === "block") {
    drawSeats();
  }
}


// start
showStep(1);
drawBookings();