// Bawat movie may sariling screening, kaya hiwalay din yung seats nila.
var screenings = [
  {
  title: "GTA 6",
  rating: "R-18",
  cinema: "Cinema 1",
  poster: "GTA6.jpg",
  time: "6:25 PM"
  },
  {
    title: "Red Dead Redemption II",
    rating: "R-18",
    cinema: "Cinema 2",
    poster: "RedDeadRedemptionII.jpg",
    time: "8:15 PM"
  }
];


var rows = ["A", "B", "C", "D", "E"];
var seatsPerRow = 8;
var prices = { Premium: 450, Regular: 280 };
var studentDiscount = 0.20;
var bookings = [];
var chosenSeat = "";
var studentRate = false;
var chosenScreening = 0;

// Kinukuha lang natin yung HTML element gamit yung id niya.
function get(id) { return document.getElementById(id); }
// Format lang ng price para maging ₱450.00 yung itsura.
function money(n) { return "₱" + n.toFixed(2); }
// Kinokopya yung template para magamit natin sa page.
function copyTemplate(id) { return get(id).content.firstElementChild.cloneNode(true); }
// Pinapalitan yung text sa class na pinili natin.
function setText(box, className, text) { box.querySelector("." + className).textContent = text; }
// Dito natin nilalagay kung anong gagawin kapag na-click yung button.
function onClick(button, action, a) {
  // Ito na mismo yung action na tatakbo pag na-click na.
  button.onclick = function () { action(a); };
}
// Kinukuha yung screening na pinili ng user para yun ang ipakita natin.
function currentScreening() { return screenings[chosenScreening]; }
// Nagpapakita ng message, tulad ng error o successful na booking.
function setMessage(id, text, kind) {
  get(id).textContent = text;
  get(id).className = kind;
}
// A at B yung Premium seats; Regular naman yung rows C hanggang E.
function seatClass(seat) { return seat.charAt(0) === "A" || seat.charAt(0) === "B" ? "Premium" : "Regular"; }
// Kinukuha yung base price ng seat bago natin i-apply yung discount.
function basePrice() { return prices[seatClass(chosenSeat)]; }
// Kung may student ID, ibabawas dito yung 20% discount.
function totalPrice() { return basePrice() * (studentRate ? 1 - studentDiscount : 1); }
// Chine-check kung booked na yung seat para sa movie na ito.
function isTaken(seat) {
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].screening === chosenScreening && bookings[i].seat === seat) return true;
  }
  return false;
}

// Pinapalit yung screen depende kung nasaan na yung user sa booking.
function showStep(n) {
  for (var i = 1; i <= 4; i++) get("step" + i).style.display = i === n ? "block" : "none";
  if (n === 1) drawMovies();
  if (n === 2) drawSeats();
  if (n === 3) drawTickets();
  if (n === 4) drawSummary();
  updateInfo();
  window.scrollTo(0, 0);
}

// Ina-update yung movie, time, at seat details sa taas ng bawat step.
function updateInfo() {
  var ids = ["info2", "info3", "info4"];
  for (var i = 0; i < ids.length; i++) {
    var box = get(ids[i]);
    if (!box) continue;
    var info = copyTemplate("infoTemplate");
    var thumb = info.querySelector(".thumb");
    var screening = currentScreening();
    thumb.src = screening.poster;
    thumb.alt = screening.title + " poster";
    setText(info, "movieTitle", screening.title);
    setText(info, "movieRating", screening.rating);
    setText(info, "cinemaText", screening.cinema);
    setText(info, "timeText", screening.time);
    setText(info, "seatText", chosenSeat || "-");
    box.textContent = "";
    box.appendChild(info);
  }
}

// Ginagawa at ipinapakita yung card at showtime ng bawat movie.
function drawMovies() {
  get("movieList").textContent = "";
  for (var i = 0; i < screenings.length; i++) {
    var screening = screenings[i];
    var card = copyTemplate("movieTemplate");
    var poster = card.querySelector(".poster-img");
    poster.src = screening.poster;
    poster.alt = screening.title + " poster";
    setText(card, "movieTitle", screening.title);
    setText(card, "movieRating", screening.rating);
    setText(card, "cinemaText", screening.cinema);
    var button = copyTemplate("timeTemplate");
    setText(button, "timeText", screening.time);
    setText(button, "cinemaText", screening.cinema);
    // Pag pinili yung showtime na ’to, i-set yung movie bago pumunta sa seat map.
    onClick(button, function (index) {
      chosenScreening = index;
      chosenSeat = "";
      studentRate = false;
      showStep(2);
    }, i);
    card.querySelector(".times").appendChild(button);
    get("movieList").appendChild(card);
  }
}

// Binubuo yung 40 seats, tapos minamarkahan kung alin yung taken na.
function drawSeats() {
  var screening = currentScreening();
  get("screenName").textContent = screening.cinema;
  get("seatMap").textContent = "";
  for (var r = 0; r < rows.length; r++) {
    var rowBox = copyTemplate("rowTemplate");
    setText(rowBox, "row-label", rows[r]);
    for (var s = 1; s <= seatsPerRow; s++) {
      var id = rows[r] + s;
      var seat = copyTemplate("seatTemplate");
      var taken = isTaken(id);
      seat.textContent = id;
      if (taken) seat.classList.add("taken");
      else if (id === chosenSeat) seat.classList.add("picked");
      seat.disabled = taken;
      seat.setAttribute("aria-label", "Seat " + id + ", " + seatClass(id) + (taken ? ", unavailable" : ", available"));
      seat.title = id + " · " + seatClass(id) + " · " + money(prices[seatClass(id)]);
      onClick(seat, pickSeat, id);
      rowBox.appendChild(seat);
    }
    get("seatMap").appendChild(rowBox);
  }
}

// Sine-save yung napiling seat basta available pa siya.
function pickSeat(id) {
  if (isTaken(id)) {
    setMessage("seatMessage", "Seat " + id + " is already booked. Choose another seat.", "error");
    return;
  }
  chosenSeat = id;
  setMessage("seatMessage", "", "");
  drawSeats();
  updateInfo();
}

// Chine-check muna kung may napiling seat bago magpatuloy sa price.
function goTickets() {
  if (!chosenSeat) {
    setMessage("seatMessage", "Please choose a seat first.", "error");
    return;
  }
  showStep(3);
}

// Ipinapakita kung Premium o Regular yung seat at yung price niya.
function drawTickets() {
  var type = chosenSeat ? seatClass(chosenSeat) : "Regular";
  get("ticketType").textContent = type;
  get("ticketPrice").textContent = money(chosenSeat ? prices[type] : 0);
  get("studentId").checked = studentRate;
  updateTotals();
}

// Recompute natin yung discount at total tuwing may pagbabago.
function updateTotals() {
  var price = chosenSeat ? basePrice() : 0;
  var discount = studentRate ? price * studentDiscount : 0;
  get("ticketType").textContent = chosenSeat ? seatClass(chosenSeat) : "-";
  get("ticketPrice").textContent = money(price);
  get("discount").textContent = "−" + money(discount);
  get("total3").textContent = money(price - discount);
}

// Kinukuha kung naka-check yung student ID, tapos update yung total.
function setStudentRate() {
  studentRate = get("studentId").checked;
  updateTotals();
}

// Ipinapakita yung final price breakdown bago i-confirm yung booking.
function drawSummary() {
  var type = chosenSeat ? seatClass(chosenSeat) : "-";
  var price = chosenSeat ? prices[type] : 0;
  var discount = studentRate ? price * studentDiscount : 0;
  get("orderClass").textContent = type + (studentRate ? " (student rate)" : "");
  get("orderPrice").textContent = money(price);
  get("orderDiscount").textContent = "−" + money(discount);
  get("orderTotal").textContent = money(price - discount);
}

// Vine-validate yung details, tapos sine-save yung booking pag okay na.
function confirmBooking() {
  var first = get("firstName").value.trim();
  var last = get("lastName").value.trim();
  var email = get("email").value.trim();
  var mobile = get("mobile").value.trim();
  if (!chosenSeat) {
    setMessage("detailsMessage", "Please go back and choose a seat.", "error");
    return;
  }
  if (!first || !last) {
    setMessage("detailsMessage", "Please enter your first and last name.", "error");
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setMessage("detailsMessage", "Please enter a valid email address.", "error");
    return;
  }
  if (!/^[0-9+()\-\s]+$/.test(mobile) || mobile.replace(/\D/g, "").length < 7) {
    setMessage("detailsMessage", "Please enter a valid mobile number.", "error");
    return;
  }
  if (isTaken(chosenSeat)) {
    setMessage("detailsMessage", "Seat " + chosenSeat + " was just booked. Go back and choose another seat.", "error");
    return;
  }
  bookings.push({
    name: first + " " + last,
    screening: chosenScreening,
    movie: currentScreening().title,
    time: currentScreening().time,
    seat: chosenSeat,
    type: seatClass(chosenSeat),
    student: studentRate,
    price: totalPrice()
  });
  setMessage("bookingMessage", "Booked seat " + chosenSeat + " for " + first + " " + last + ".", "success");
  setMessage("detailsMessage", "", "");
  // Clear muna yung form para ready na ulit sa next booking.
  ["firstName", "lastName", "email", "mobile"].forEach(function (id) { get(id).value = ""; });
  chosenSeat = "";
  studentRate = false;
  showStep(1);
  drawBookings();
  get("bookings").scrollIntoView();
}

// Ipinapakita lahat ng bookings, ilan sila, at magkano yung total sales.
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
    setText(row, "bClass", b.type + (b.student ? " (student)" : ""));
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

// Kinakansela yung booking para open na ulit yung seat.
function cancelBooking(i) {
  var b = bookings[i];
  bookings.splice(i, 1);
  setMessage("bookingMessage", "Cancelled seat " + b.seat + ". It is available again.", "success");
  drawBookings();
  if (get("step2").style.display === "block") drawSeats();
}

get("studentId").addEventListener("change", setStudentRate);
showStep(1);
drawBookings();
