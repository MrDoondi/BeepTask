var ALIASES = {
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  delhi: "New Delhi",
  "navi mumbai": "Mumbai"
};

var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

var feed = [];
var ready = false;
var citySelect = document.getElementById("city");
var searchBox = document.getElementById("q");
var count = document.getElementById("count");
var list = document.getElementById("list");
var clearButton = document.getElementById("clear");
var finder = document.querySelector(".finder");
var mark = document.querySelector(".mark");

function cityName(city) {
  var cleaned = String(city || "").trim().toLowerCase();
  if (ALIASES[cleaned]) return ALIASES[cleaned];
  return cleaned.replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
}

function minYears(experience) {
  var text = String(experience || "").toLowerCase();
  if (text.indexOf("fresher") !== -1 || text.indexOf("intern") !== -1) return 0;
  var nums = text.match(/\d+/g);
  if (!nums) return null;
  return Math.min.apply(null, nums.map(Number));
}

function isFresher(job) {
  var years = minYears(job.experience);
  return years !== null && years <= 1;
}

function fresherFeed(jobs) {
  var seen = {};
  var rows = [];
  jobs.forEach(function (job) {
    var key = [
      String(job.company || "").trim().toLowerCase(),
      String(job.title || "").trim().toLowerCase(),
      cityName(job.city)
    ].join("|");
    if (seen[key]) return;
    seen[key] = true;
    if (!isFresher(job)) return;
    rows.push(Object.assign({}, job, { city: cityName(job.city) }));
  });
  rows.sort(function (a, b) { return String(b.posted_on).localeCompare(String(a.posted_on)); });
  return rows;
}

function addOption(value, label) {
  var option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  citySelect.appendChild(option);
}

function formatPosted(iso) {
  var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!match) return iso || "";
  var month = MONTHS[Number(match[2]) - 1];
  if (!month) return iso;
  return Number(match[3]) + " " + month + " " + match[1];
}

function initials(company) {
  var words = String(company || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (!words.length) return "•";
  return words.map(function (word) { return word.charAt(0).toUpperCase(); }).join("");
}

function card(job) {
  var box = document.createElement("article");
  var top = document.createElement("div");
  var seal = document.createElement("span");
  var copy = document.createElement("div");
  var title = document.createElement("h2");
  var company = document.createElement("p");
  var facts = document.createElement("p");
  var foot = document.createElement("div");
  var posted = document.createElement("time");
  var link = document.createElement("a");

  box.className = "job";
  top.className = "job-top";
  seal.className = "seal";
  seal.setAttribute("aria-hidden", "true");
  seal.textContent = initials(job.company);
  copy.className = "job-copy";
  title.textContent = job.title;
  company.className = "company";
  company.textContent = job.company;
  facts.className = "facts";
  facts.textContent = job.city + "  ·  " + job.experience;
  foot.className = "job-foot";
  posted.dateTime = job.posted_on;
  posted.textContent = formatPosted(job.posted_on);
  link.href = job.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "View role";
  link.setAttribute("aria-label", "View " + job.title + " at " + job.company);

  copy.appendChild(title);
  copy.appendChild(company);
  top.appendChild(seal);
  top.appendChild(copy);
  foot.appendChild(posted);
  foot.appendChild(link);
  box.appendChild(top);
  box.appendChild(facts);
  box.appendChild(foot);
  return box;
}

function setMessage(text) {
  var note = document.createElement("p");
  note.className = "message";
  note.textContent = text;
  list.className = "list";
  list.replaceChildren(note);
}

function summary(total) {
  var noun = total === 1 ? "role" : "roles";
  var text = total + " " + noun;
  var city = citySelect.value;
  var query = searchBox.value.trim();
  if (city) text += " in " + city;
  if (query) text += " matching \u201c" + query + "\u201d";
  return text;
}

function show() {
  if (!ready) return;
  var city = citySelect.value;
  var query = searchBox.value.trim().toLowerCase();
  clearButton.hidden = !city && !searchBox.value.trim();

  var rows = feed.filter(function (job) {
    if (city && job.city !== city) return false;
    if (!query) return true;
    var haystack = (job.title + " " + job.company).toLowerCase();
    return haystack.indexOf(query) !== -1;
  });

  count.textContent = summary(rows.length);
  if (!rows.length) {
    setMessage("Nothing matches. Try another city, or a shorter search.");
    return;
  }

  var fragment = document.createDocumentFragment();
  rows.forEach(function (job) { fragment.appendChild(card(job)); });
  list.className = "list results";
  list.replaceChildren(fragment);
}

function resetFilters() {
  citySelect.value = "";
  searchBox.value = "";
  show();
}

finder.addEventListener("submit", function (event) {
  event.preventDefault();
  show();
});

citySelect.addEventListener("change", show);
searchBox.addEventListener("input", show);
clearButton.addEventListener("click", resetFilters);

mark.addEventListener("click", function (event) {
  event.preventDefault();
  resetFilters();
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
});

fetch("data/jobs.json")
  .then(function (response) {
    if (!response.ok) throw new Error("bad status");
    return response.json();
  })
  .then(function (jobs) {
    feed = fresherFeed(jobs);
    var cities = [];
    feed.forEach(function (job) {
      if (cities.indexOf(job.city) === -1) cities.push(job.city);
    });
    cities.sort();
    cities.forEach(function (name) { addOption(name, name); });
    ready = true;
    show();
  })
  .catch(function () {
    count.textContent = "The job list could not be loaded.";
    setMessage("Open this page from a local server in the project folder, then refresh.");
  });
