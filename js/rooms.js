// ===== ROOM FILTERING =====
function filterRooms() {
  const type = document.getElementById('filterType').value;
  const price = document.getElementById('filterPrice').value;
  const guests = document.getElementById('filterGuests').value;

  document.querySelectorAll('.room-card').forEach(card => {
    const cardType = card.dataset.type;
    const cardPrice = parseInt(card.dataset.price);
    const cardGuests = parseInt(card.dataset.guests);

    let show = true;

    if (type !== 'all' && cardType !== type) show = false;

    if (price !== 'all') {
      if (price === '500+') {
        if (cardPrice < 500) show = false;
      } else {
        const [min, max] = price.split('-').map(Number);
        if (cardPrice < min || cardPrice > max) show = false;
      }
    }

    if (guests !== 'all') {
      const g = parseInt(guests);
      if (g === 3) {
        if (cardGuests < 3) show = false;
      } else {
        if (cardGuests !== g) show = false;
      }
    }

    card.style.display = show ? '' : 'none';
  });
}

// Pre-select room from URL params
(function() {
  const params = new URLSearchParams(window.location.search);
  if (params.has('type')) {
    const filterType = document.getElementById('filterType');
    if (filterType) {
      filterType.value = params.get('type');
      filterRooms();
    }
  }
})();
