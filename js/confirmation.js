// ===== LOAD CONFIRMATION DATA =====
(function loadConfirmation() {
  const data = JSON.parse(localStorage.getItem('lastBooking'));

  if (!data) {
    document.getElementById('confirmationDetails').innerHTML = `
      <div style="text-align: center; padding: 40px;">
        <p style="font-size: 1.1rem; color: var(--gray-500); margin-bottom: 20px;">No booking data found. Please make a reservation first.</p>
        <a href="booking.html" class="btn btn-primary">Make a Booking</a>
      </div>
    `;
    return;
  }

  // Fill in all fields
  document.getElementById('confRef').textContent = data.ref;
  document.getElementById('confDate').textContent = formatDate(data.bookedAt ? data.bookedAt.split('T')[0] : '');
  document.getElementById('confCompany').textContent = data.company;
  document.getElementById('confContact').textContent = data.contact;
  document.getElementById('confEmail').textContent = data.email;
  document.getElementById('confPhone').textContent = data.phone;
  document.getElementById('confCheckIn').textContent = formatDate(data.checkIn);
  document.getElementById('confCheckOut').textContent = formatDate(data.checkOut);
  document.getElementById('confRoomType').textContent = getRoomName(data.roomType);
  document.getElementById('confNumGuests').textContent = data.numGuests + ' guests';
  document.getElementById('confNights').textContent = data.nights + ' nights';
  document.getElementById('confSubtotal').textContent = formatCurrency(data.subtotal);
  document.getElementById('confTax').textContent = formatCurrency(data.tax);
  document.getElementById('confTotal').textContent = formatCurrency(data.total);

  if (data.hasDiscount) {
    document.getElementById('confDiscountRow').style.display = 'flex';
    document.getElementById('confDiscount').textContent = '-' + formatCurrency(data.discount);
  }

  // Guest list
  const guestListEl = document.getElementById('confGuestList');
  if (data.guests && data.guests.length > 0) {
    guestListEl.innerHTML = data.guests.map((g, i) => `
      <div class="conf-guest">
        <span><strong>${i + 1}.</strong> ${escapeHTML(g.name)}</span>
        <span>${escapeHTML(g.email)}</span>
      </div>
    `).join('');
  } else {
    guestListEl.innerHTML = '<p style="color: var(--gray-500);">No guest details provided.</p>';
  }
})();
