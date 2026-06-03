console.log("Welcome to the Community Portal");

const eventFees = {
  Wellness: "Free",
  Environment: "Free",
  Culture: "Rs. 150",
  Learning: "Rs. 250"
};

const today = new Date();
let events = [];
let filteredEvents = [];
let hasUnsavedFormChanges = false;

class CommunityEvent {
  constructor({ id, name, date, category, location, seats, fee, description }) {
    this.id = id;
    this.name = name;
    this.date = date;
    this.category = category;
    this.location = location;
    this.seats = seats;
    this.fee = fee;
    this.description = description;
  }

  checkAvailability() {
    return new Date(this.date) >= today && this.seats > 0;
  }
}

function createCategoryRegistrationTracker() {
  const totals = {};
  return function track(category) {
    totals[category] = (totals[category] || 0) + 1;
    return totals[category];
  };
}

const trackCategoryRegistration = createCategoryRegistrationTracker();

function addEvent(eventData) {
  const event = new CommunityEvent(eventData);
  events.push(event);
  return event;
}

function filterEventsByCategory(category = "all", source = events, callback = event => event) {
  return source
    .filter(event => category === "all" || event.category === category)
    .map(callback);
}

function filterBySearch(source, searchTerm = "") {
  const normalizedTerm = searchTerm.trim().toLowerCase();
  return source.filter(({ name, location, category }) => {
    const searchableText = `${name} ${location} ${category}`.toLowerCase();
    return searchableText.includes(normalizedTerm);
  });
}

function validUpcomingEvents(source = events) {
  return source.filter(event => event.checkAvailability());
}

function renderEvents(source = validUpcomingEvents()) {
  const eventList = document.querySelector("#eventList");
  const compact = document.querySelector("#compactToggle").checked;
  eventList.innerHTML = "";

  if (!source.length) {
    eventList.innerHTML = '<p class="text-muted">No events match the current filters.</p>';
    updateStats([]);
    return;
  }

  const cards = source.map(({ id, name, date, category, location, seats, fee, description }) => {
    const column = document.createElement("div");
    column.className = "col-sm-6 col-lg-4";

    const card = document.createElement("article");
    card.className = `eventCard d-flex flex-column justify-content-between ${compact ? "compact" : ""}`;
    card.innerHTML = `
      <div>
        <div class="d-flex justify-content-between align-items-center gap-2">
          <span class="badge text-bg-info">${category}</span>
          <span class="seat-pill">${seats} seats</span>
        </div>
        <h3 class="h5 mt-3">${name}</h3>
        <p class="event-meta mb-2"><i class="bi bi-calendar3"></i> ${date} | <i class="bi bi-geo-alt"></i> ${location}</p>
        <p>${description}</p>
      </div>
      <button class="btn btn-outline-primary mt-2" type="button" data-register="${id}">
        <i class="bi bi-person-plus"></i> Register | ${fee}
      </button>
    `;
    column.append(card);
    return column;
  });

  eventList.append(...cards);
  updateStats(source);
}

function applyFilters() {
  const category = document.querySelector("#categoryFilter").value;
  const location = document.querySelector("#locationFilter").value;
  const searchTerm = document.querySelector("#siteSearch").value;
  const clonedEvents = [...validUpcomingEvents()];

  filteredEvents = filterEventsByCategory(category, clonedEvents)
    .filter(event => location === "all" || event.location === location);

  filteredEvents = filterBySearch(filteredEvents, searchTerm);
  renderEvents(filteredEvents);
}

function updateStats(source = filteredEvents) {
  const seats = source.reduce((total, event) => total + event.seats, 0);
  document.querySelector("#visibleEventCount").textContent = source.length;
  document.querySelector("#seatTotal").textContent = seats;
}

function registerUser(eventId) {
  try {
    const event = events.find(item => item.id === Number(eventId));

    if (!event) {
      throw new Error("Event was not found.");
    }

    if (!event.checkAvailability()) {
      throw new Error("This event is full or no longer upcoming.");
    }

    event.seats--;
    const categoryTotal = trackCategoryRegistration(event.category);
    document.querySelector("#registrationTotal").textContent = Number(document.querySelector("#registrationTotal").textContent) + 1;
    document.querySelector("#confirmationOutput").textContent = `Registered interest for ${event.name}. ${categoryTotal} ${event.category.toLowerCase()} registration(s) tracked this session.`;
    applyFilters();
  } catch (error) {
    console.error(error);
    document.querySelector("#confirmationOutput").textContent = error.message;
  }
}

function validatePhone() {
  const phone = document.querySelector("#phone");
  const error = document.querySelector("#phoneError");
  const isValid = /^[6-9]\d{9}$/.test(phone.value.trim());
  error.textContent = isValid || !phone.value ? "" : "Enter a valid 10-digit mobile number.";
  return isValid;
}

function updateFee() {
  const eventType = document.querySelector("#eventType").value;
  document.querySelector("#eventFee").textContent = eventFees[eventType] || "Select type";
  localStorage.setItem("preferredEventType", eventType);
  sessionStorage.setItem("lastTouchedField", "eventType");
}

async function fetchEvents() {
  const spinner = document.querySelector("#loadingSpinner");
  spinner.classList.remove("d-none");

  try {
    await fetchEventsWithThen();
    const response = await fetch("mock-events.json");
    const data = await response.json();
    data.forEach(addEvent);
    filteredEvents = validUpcomingEvents();
    renderEvents(filteredEvents);
    console.table(events.map(event => Object.entries(event)));
  } catch (error) {
    console.error("Unable to load events", error);
    document.querySelector("#eventList").innerHTML = '<p class="text-danger">Events could not be loaded. Start a local server and try again.</p>';
  } finally {
    spinner.classList.add("d-none");
  }
}

function fetchEventsWithThen() {
  return fetch("mock-events.json")
    .then(response => {
      if (!response.ok) {
        throw new Error("Mock API unavailable.");
      }
      return response.json();
    })
    .then(data => console.log(`Mock API preview loaded ${data.length} events.`))
    .catch(error => {
      console.warn("Preview fetch failed", error);
      throw error;
    });
}

function simulateRegistrationPost(payload) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({
        ok: true,
        reference: `CC-${Date.now().toString().slice(-6)}`,
        payload
      });
    }, 700);
  });
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const output = document.querySelector("#confirmationOutput");
  const { fullName, email, eventDate, eventType, message } = form.elements;

  if (!form.checkValidity() || !validatePhone()) {
    form.classList.add("was-validated");
    output.textContent = "Please fix the highlighted fields.";
    return;
  }

  const payload = {
    name: fullName.value.trim(),
    email: email.value.trim(),
    eventDate: eventDate.value,
    eventType: eventType.value,
    message: message.value.trim()
  };

  console.log("Submitting registration payload", payload);
  simulateRegistrationPost(payload).then(result => {
    output.textContent = result.ok
      ? `Thank you, ${payload.name}. Confirmation reference: ${result.reference}.`
      : "Registration failed. Please try again.";
    hasUnsavedFormChanges = false;
    form.reset();
    form.classList.remove("was-validated");
    document.querySelector("#eventFee").textContent = "Select type";
    document.querySelector("#characterCount").textContent = "0";
  });
}

function findNearbyEvents() {
  const output = document.querySelector("#locationOutput");

  if (!navigator.geolocation) {
    output.textContent = "Geolocation is not supported in this browser.";
    return;
  }

  output.textContent = "Requesting your location...";
  navigator.geolocation.getCurrentPosition(
    position => {
      const { latitude, longitude } = position.coords;
      output.textContent = `Nearest events can be checked near latitude ${latitude.toFixed(4)}, longitude ${longitude.toFixed(4)}.`;
    },
    error => {
      const messages = {
        1: "Location permission was denied.",
        2: "Location information is unavailable.",
        3: "Location request timed out."
      };
      output.textContent = messages[error.code] || "Unable to get location.";
    },
    {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 0
    }
  );
}

function hydratePreference() {
  const preferredType = localStorage.getItem("preferredEventType");
  if (preferredType) {
    document.querySelector("#eventType").value = preferredType;
    updateFee();
  }
}

function resetBrowseControls() {
  document.querySelector("#categoryFilter").value = "all";
  document.querySelector("#locationFilter").value = "all";
  document.querySelector("#siteSearch").value = "";
  document.querySelector("#compactToggle").checked = false;
}

function clearPreferences() {
  localStorage.clear();
  sessionStorage.clear();
  document.querySelector("#eventType").value = "";
  document.querySelector("#eventFee").textContent = "Select type";
  document.querySelector("#confirmationOutput").textContent = "Stored preferences were cleared.";
}

function bindEvents() {
  document.querySelector("#categoryFilter").onchange = applyFilters;
  document.querySelector("#locationFilter").onchange = applyFilters;
  document.querySelector("#siteSearch").addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  });
  document.querySelector("#siteSearch").addEventListener("input", applyFilters);
  document.querySelector("#compactToggle").addEventListener("change", applyFilters);
  document.querySelector("#eventType").onchange = updateFee;
  document.querySelector("#phone").onblur = validatePhone;
  document.querySelector("#message").addEventListener("keyup", event => {
    document.querySelector("#characterCount").textContent = event.currentTarget.value.length;
  });
  document.querySelector("#eventList").onclick = event => {
    const button = event.target.closest("[data-register]");
    if (button) {
      registerUser(button.dataset.register);
    }
  };
  document.querySelectorAll(".event-photo").forEach(photo => {
    photo.ondblclick = () => photo.classList.toggle("is-enlarged");
  });
  document.querySelector("#registrationForm").addEventListener("submit", handleFormSubmit);
  document.querySelector("#registrationForm").addEventListener("input", () => {
    hasUnsavedFormChanges = true;
  });
  document.querySelector("#nearbyBtn").onclick = findNearbyEvents;
  document.querySelector("#clearPreferences").onclick = clearPreferences;
  document.querySelector("#promoVideo").oncanplay = () => {
    document.querySelector("#videoStatus").textContent = "Video ready to play.";
  };
}

window.onbeforeunload = event => {
  if (!hasUnsavedFormChanges) {
    return undefined;
  }
  event.preventDefault();
  event.returnValue = "";
  return "";
};

window.addEventListener("load", () => {
  alert("Community portal loaded successfully.");
  resetBrowseControls();
  bindEvents();
  hydratePreference();
  fetchEvents();

  if (window.jQuery) {
    $("#registerBtn").on("click", () => $("#confirmationOutput").fadeOut(80).fadeIn(160));
  }
});
