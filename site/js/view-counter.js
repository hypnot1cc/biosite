const viewCounter = document.querySelector("#view-counter");
const viewCount = document.querySelector("#view-count");
const viewCounterUrl = new URL("https://counterapi.com/api/hypnot1cc-biosite/view/homepage");
viewCounterUrl.searchParams.set("unique", "true");

async function loadViewCount() {
  try {
    const response = await fetch(viewCounterUrl, { cache: "no-store", credentials: "omit" });
    if (!response.ok) throw new Error("Visitor counter unavailable");
    const result = await response.json();
    const count = Number(result.value);
    if (!Number.isFinite(count)) throw new Error("Visitor count was missing");

    viewCount.textContent = new Intl.NumberFormat().format(count);
    viewCounter.title = "Unique site visitors";
  } catch {
    viewCount.textContent = "0";
    viewCounter.title = "Visitor count will update when the counter service is available";
  }
}

loadViewCount();

