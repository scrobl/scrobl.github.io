// Shows the spot in the link, after the "#". Browsers never send that part to the website, and this page sends it nowhere either.
// The app makes these links in iOS/Share/SharedSpot.swift. Anyone can make one, so everything is shown as plain text.
"use strict";

function read(fragment) {
  try {
    const bytes = Uint8Array.from(atob(fragment.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    const spot = JSON.parse(new TextDecoder().decode(bytes));
    const fits = (n, most) => typeof n === "number" && Math.abs(n) <= most;
    return fits(spot.lat, 90) && fits(spot.lon, 180) ? spot : null;
  } catch { return null; }
}

function show() {
  const at = id => document.getElementById(id), text = value => typeof value === "string" ? value.trim() : "";
  const fragment = location.hash.slice(1), spot = fragment ? read(fragment) : null;
  at("spot").hidden = !spot; at("none").hidden = !!spot; at("open").hidden = !spot;
  if (!spot) {
    if (fragment) {
      at("noneTitle").textContent = "This spot can't be shown";
      at("noneText").textContent = "Part of the link may be missing. Ask for it again, or look for a map link in the same message.";
    }
    return;
  }
  const place = `${spot.lat},${spot.lon}`, title = text(spot.title) || text(spot.place) || "A spot";
  at("title").textContent = title;
  at("note").textContent = text(spot.note); at("note").hidden = !text(spot.note);
  at("cut").hidden = spot.cut !== true;

  const facts = [];
  if (text(spot.category)) facts.push(["Category", text(spot.category)]);
  if (Array.isArray(spot.details)) for (const pair of spot.details.slice(0, 50)) if (Array.isArray(pair) && text(pair[0]) && text(pair[1])) facts.push([text(pair[0]), text(pair[1])]);
  if (typeof spot.marked === "number" && spot.marked > 0 && spot.marked < 1e11) facts.push(["Marked", new Date(spot.marked * 1000).toLocaleDateString(undefined, { dateStyle: "medium" })]);
  facts.push(["Coordinates", `${spot.lat.toFixed(5)}, ${spot.lon.toFixed(5)}`]);
  at("facts").replaceChildren(...facts.map(([name, value]) => {
    const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = name; dd.textContent = value; row.append(dt, dd);
    return row;
  }));

  at("apple").href = `https://maps.apple.com/?ll=${place}&q=${encodeURIComponent(title)}`;
  at("google").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
  at("open").href = `thereagain://shared/#${fragment}`;
}

addEventListener("hashchange", show);
show();
