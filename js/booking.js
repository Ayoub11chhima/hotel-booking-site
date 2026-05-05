// ===== BOOKING FORM LOGIC =====

let currentStep = 1;
let guestCount = 0;

// Room prices
const roomPrices = {
  'standard-single': 120,
  'standard-double': 150,
  'deluxe-single': 190,
  'deluxe-double': 230,
  'executive': 320,
  'presidential-suite': 550
};

// Initialize
(function init() {
  // Set min dates
  const today = localDateString();
  const checkIn = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');
  if (checkIn) checkIn.min = today;
  if (checkOut) checkOut.min = today;

  // Check URL params for pre-selected room
  const params = new URLSearchParams(window.location.search);
  if (params.has('room')) {
    const roomType = document.getElementById('roomType');
    if (roomType) roomType.value = params.get('room');
  }

  // Listen for changes to update cost
  ['numGuests', 'roomType', 'checkIn', 'checkOut'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', updateCostSummary);
  });

  // checkIn changes min of checkOut
  if (checkIn) {
    checkIn.addEventListener('change', () => {
      if (checkIn.value) {
        const next = new Date(checkIn.value + 'T00:00:00');
        next.setDate(next.getDate() + 1);
        checkOut.min = localDateString(next);
        if (checkOut.value && checkOut.value <= checkIn.value) {
          checkOut.value = localDateString(next);
        }
        updateCostSummary();
      }
    });
  }

  updateCostSummary();
})();

// ===== COST SUMMARY =====
function updateCostSummary() {
  const roomType = document.getElementById('roomType');
  const numGuests = document.getElementById('numGuests');
  const checkIn = document.getElementById('checkIn');
  const checkOut = document.getElementById('checkOut');

  const roomValue = roomType ? roomType.value : 'standard-single';
  const pricePerNight = roomPrices[roomValue] || 120;
  const guests = numGuests ? parseInt(numGuests.value) || 0 : 0;

  let nights = 0;
  if (checkIn && checkOut && checkIn.value && checkOut.value) {
    const d1 = new Date(checkIn.value + 'T00:00:00');
    const d2 = new Date(checkOut.value + 'T00:00:00');
    nights = Math.max(0, Math.round((d2 - d1) / (1000 * 60 * 60 * 24)));
  }

  const subtotal = pricePerNight * guests * nights;
  const hasDiscount = guests >= 10;
  const discount = hasDiscount ? Math.round(subtotal * 0.15) : 0;
  const afterDiscount = subtotal - discount;
  const tax = Math.round(afterDiscount * 0.12);
  const total = afterDiscount + tax;

  document.getElementById('summaryRoom').textContent = getRoomName(roomValue);
  document.getElementById('summaryGuests').textContent = guests || '—';
  document.getElementById('summaryNights').textContent = nights || '—';
  document.getElementById('summaryPrice').textContent = formatCurrency(pricePerNight);
  document.getElementById('summarySubtotal').textContent = formatCurrency(subtotal);
  document.getElementById('summaryTax').textContent = formatCurrency(tax);
  document.getElementById('summaryTotal').textContent = formatCurrency(total);

  const discountLine = document.getElementById('discountLine');
  if (hasDiscount) {
    discountLine.style.display = 'flex';
    document.getElementById('summaryDiscount').textContent = '-' + formatCurrency(discount);
  } else {
    discountLine.style.display = 'none';
  }
}

// ===== STEP NAVIGATION =====
function goToStep(step) {
  // Validate current step before moving forward
  if (step > currentStep) {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
  }

  currentStep = step;

  // Update form visibility
  document.getElementById('formStep1').style.display = step === 1 ? '' : 'none';
  document.getElementById('formStep2').style.display = step === 2 ? '' : 'none';
  document.getElementById('formStep3').style.display = step === 3 ? '' : 'none';

  // Update progress indicators
  for (let i = 1; i <= 3; i++) {
    const stepEl = document.getElementById('step' + i);
    stepEl.classList.remove('active', 'completed');
    if (i === step) stepEl.classList.add('active');
    if (i < step) stepEl.classList.add('completed');
  }
  for (let i = 1; i <= 2; i++) {
    const conn = document.getElementById('conn' + i);
    conn.classList.toggle('active', i < step);
  }

  // Generate guest rows when entering step 2
  if (step === 2) {
    generateGuestRows();
  }

  // Build review when entering step 3
  if (step === 3) {
    buildReview();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== VALIDATION =====
function validateStep1() {
  const fields = ['companyName', 'contactName', 'contactEmail', 'contactPhone', 'checkIn', 'checkOut', 'numGuests'];
  let valid = true;

  fields.forEach(id => {
    const el = document.getElementById(id);
    if (!el.value || el.value === '') {
      el.style.borderColor = '#dc2626';
      valid = false;
    } else {
      el.style.borderColor = '';
    }
  });

  if (!valid) {
    alert('Please fill in all required fields.');
    return false;
  }

  const checkIn = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;
  if (checkOut <= checkIn) {
    alert('Check-out date must be after check-in date.');
    document.getElementById('checkOut').style.borderColor = '#dc2626';
    return false;
  }

  return true;
}

function validateStep2() {
  const guestRows = document.querySelectorAll('.guest-row');
  let valid = true;

  guestRows.forEach(row => {
    row.querySelectorAll('input[required]').forEach(input => {
      if (!input.value.trim()) {
        input.style.borderColor = '#dc2626';
        valid = false;
      } else {
        input.style.borderColor = '';
      }
    });
  });

  if (!valid) {
    alert('Please fill in all guest names and email addresses.');
  }
  return valid;
}

// ===== GUEST LIST =====
function generateGuestRows() {
  const numGuests = parseInt(document.getElementById('numGuests').value) || 1;
  const container = document.getElementById('guestList');
  const existingCount = container.querySelectorAll('.guest-row').length;

  // Only regenerate if count changed
  if (existingCount === numGuests) return;

  container.innerHTML = '';
  guestCount = 0;

  for (let i = 0; i < numGuests; i++) {
    addGuest();
  }
}

function addGuest() {
  const numGuests = parseInt(document.getElementById('numGuests').value) || 30;
  const container = document.getElementById('guestList');
  const currentCount = container.querySelectorAll('.guest-row').length;

  if (currentCount >= 30) {
    alert('Maximum 30 guests allowed.');
    return;
  }

  guestCount++;
  const row = document.createElement('div');
  row.className = 'guest-row';
  row.innerHTML = `
    <div class="form-group">
      <label>Guest ${guestCount} - Full Name</label>
      <input type="text" placeholder="Full Name" required class="guest-name">
    </div>
    <div class="form-group">
      <label>Email</label>
      <input type="email" placeholder="email@company.com" required class="guest-email">
    </div>
    <div class="form-group">
      <label>Room Preference</label>
      <select class="guest-room-pref">
        <option value="no-preference">No Preference</option>
        <option value="high-floor">High Floor</option>
        <option value="low-floor">Low Floor</option>
        <option value="quiet">Quiet Zone</option>
        <option value="accessible">Accessible Room</option>
      </select>
    </div>
    <button class="remove-guest" onclick="removeGuest(this)" title="Remove guest">&times;</button>
  `;
  container.appendChild(row);

  // Update numGuests if manually adding
  if (currentCount + 1 > numGuests) {
    document.getElementById('numGuests').value = currentCount + 1;
    updateCostSummary();
  }
}

function removeGuest(btn) {
  const container = document.getElementById('guestList');
  if (container.querySelectorAll('.guest-row').length <= 1) {
    alert('At least one guest is required.');
    return;
  }
  btn.closest('.guest-row').remove();

  // Re-number guests
  container.querySelectorAll('.guest-row').forEach((row, idx) => {
    row.querySelector('label').textContent = `Guest ${idx + 1} - Full Name`;
  });

  // Update count
  const newCount = container.querySelectorAll('.guest-row').length;
  document.getElementById('numGuests').value = newCount;
  guestCount = newCount;
  updateCostSummary();
}

// ===== REVIEW =====
function buildReview() {
  const company = document.getElementById('companyName').value;
  const contact = document.getElementById('contactName').value;
  const email = document.getElementById('contactEmail').value;
  const phone = document.getElementById('contactPhone').value;
  const checkIn = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;
  const roomType = document.getElementById('roomType').value;
  const numGuests = parseInt(document.getElementById('numGuests').value);
  const specialReqs = document.getElementById('specialRequests').value;

  const d1 = new Date(checkIn + 'T00:00:00');
  const d2 = new Date(checkOut + 'T00:00:00');
  const nights = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  const pricePerNight = roomPrices[roomType];
  const subtotal = pricePerNight * numGuests * nights;
  const hasDiscount = numGuests >= 10;
  const discount = hasDiscount ? Math.round(subtotal * 0.15) : 0;
  const afterDiscount = subtotal - discount;
  const tax = Math.round(afterDiscount * 0.12);
  const total = afterDiscount + tax;

  // Gather guest data
  const guests = [];
  document.querySelectorAll('.guest-row').forEach(row => {
    guests.push({
      name: row.querySelector('.guest-name').value,
      email: row.querySelector('.guest-email').value,
      pref: row.querySelector('.guest-room-pref').value
    });
  });

  let html = `
    <div class="conf-section">
      <h3>Company Details</h3>
      <div class="conf-row"><span class="label">Company</span><span class="value">${escapeHTML(company)}</span></div>
      <div class="conf-row"><span class="label">Contact</span><span class="value">${escapeHTML(contact)}</span></div>
      <div class="conf-row"><span class="label">Email</span><span class="value">${escapeHTML(email)}</span></div>
      <div class="conf-row"><span class="label">Phone</span><span class="value">${escapeHTML(phone)}</span></div>
    </div>
    <div class="conf-section">
      <h3>Stay Details</h3>
      <div class="conf-row"><span class="label">Check-in</span><span class="value">${formatDate(checkIn)}</span></div>
      <div class="conf-row"><span class="label">Check-out</span><span class="value">${formatDate(checkOut)}</span></div>
      <div class="conf-row"><span class="label">Room Type</span><span class="value">${getRoomName(roomType)}</span></div>
      <div class="conf-row"><span class="label">Guests</span><span class="value">${numGuests}</span></div>
      <div class="conf-row"><span class="label">Nights</span><span class="value">${nights}</span></div>
    </div>
    <div class="conf-section">
      <h3>Guests (${guests.length})</h3>
      <div class="conf-guest-list">
        ${guests.map((g, i) => `
          <div class="conf-guest">
            <span><strong>${i+1}.</strong> ${escapeHTML(g.name)}</span>
            <span>${escapeHTML(g.email)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  if (specialReqs) {
    html += `
      <div class="conf-section">
        <h3>Special Requests</h3>
        <p style="color: var(--gray-700); font-size: .95rem;">${escapeHTML(specialReqs)}</p>
      </div>
    `;
  }

  html += `
    <div class="conf-section">
      <h3>Cost Summary</h3>
      <div class="conf-row"><span class="label">${numGuests} rooms x ${nights} nights x ${formatCurrency(pricePerNight)}</span><span class="value">${formatCurrency(subtotal)}</span></div>
      ${hasDiscount ? `<div class="conf-row" style="color: var(--success);"><span class="label">Group Discount (15%)</span><span class="value">-${formatCurrency(discount)}</span></div>` : ''}
      <div class="conf-row"><span class="label">Taxes & Fees (12%)</span><span class="value">${formatCurrency(tax)}</span></div>
      <div class="conf-row" style="font-weight: 800; font-size: 1.1rem; color: var(--primary); padding-top: 12px; border-top: 2px solid var(--gray-100);">
        <span class="label">Total</span><span class="value">${formatCurrency(total)}</span>
      </div>
    </div>
  `;

  document.getElementById('reviewContent').innerHTML = html;
}

// ===== CONFIRM BOOKING =====
function confirmBooking() {
  if (!document.getElementById('agreeTerms').checked) {
    alert('Please agree to the terms and conditions to proceed.');
    return;
  }

  // Generate reference number
  const ref = 'GH-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();

  // Gather all data
  const company = document.getElementById('companyName').value;
  const contact = document.getElementById('contactName').value;
  const email = document.getElementById('contactEmail').value;
  const phone = document.getElementById('contactPhone').value;
  const checkIn = document.getElementById('checkIn').value;
  const checkOut = document.getElementById('checkOut').value;
  const roomType = document.getElementById('roomType').value;
  const numGuests = parseInt(document.getElementById('numGuests').value);

  const d1 = new Date(checkIn + 'T00:00:00');
  const d2 = new Date(checkOut + 'T00:00:00');
  const nights = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  const pricePerNight = roomPrices[roomType];
  const subtotal = pricePerNight * numGuests * nights;
  const hasDiscount = numGuests >= 10;
  const discount = hasDiscount ? Math.round(subtotal * 0.15) : 0;
  const afterDiscount = subtotal - discount;
  const tax = Math.round(afterDiscount * 0.12);
  const total = afterDiscount + tax;

  const guests = [];
  document.querySelectorAll('.guest-row').forEach(row => {
    guests.push({
      name: row.querySelector('.guest-name').value,
      email: row.querySelector('.guest-email').value,
      pref: row.querySelector('.guest-room-pref').value
    });
  });

  // Save to localStorage
  const bookingData = {
    ref, company, contact, email, phone,
    checkIn, checkOut, roomType, numGuests, nights,
    pricePerNight, subtotal, discount, tax, total,
    hasDiscount, guests,
    bookedAt: new Date().toISOString()
  };

  localStorage.setItem('lastBooking', JSON.stringify(bookingData));

  // Navigate to confirmation
  window.location.href = 'confirmation.html';
}
