async function loadJSON(URL) {
  try {
    const res = await fetch(URL);
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  }
  catch (err) {
    console.error(err);
    return null;
  }
}

const PRODUCT_JSON_URL = "./product-info.json";
const SERVICE_JSON_URL = "./service.json";

const NO_IMG = "./assets/tmp.png";

const billContainer = document.getElementById("bill-container");
const productSelector = document.getElementById("product-selection");
const topImg = document.querySelector("#bill-container .top img");
const priceText = document.querySelector("#bill-container .price i");
const previewBox = document.querySelector("#bill-container .preview");
const descriptionText = document.querySelector("#bill-container .info .desc");
const serviceList = document.getElementById("service-list");

const [productInfo, serviceInfo] = await Promise.all([
  loadJSON(PRODUCT_JSON_URL),
  loadJSON(SERVICE_JSON_URL)
]);

function formatPrice(value) {
  return value.toLocaleString("vi-VN") + "₫";
}

function create(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function loadOpts() {
  productSelector.replaceChildren();
  for (const [id, product] of Object.entries(productInfo)) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = product.name;
    productSelector.appendChild(option);
  }

  const fromUrl = new URLSearchParams(location.search).get("product");
  if (fromUrl && productInfo[fromUrl]) productSelector.value = fromUrl;
}

const popup = document.createElement("div");
popup.id = "img-popup";
const popupImg = document.createElement("img");
const popupClose = document.createElement("button");
popupClose.textContent = "×";
popup.append(popupImg, popupClose);
document.body.appendChild(popup);

function openPopup(src, alt) {
  popupImg.src = src;
  popupImg.alt = alt;
  popup.classList.add("show");
}

function closePopup() {
  popup.classList.remove("show");
}

popup.addEventListener("click", (e) => {
  if (e.target !== popupImg) closePopup();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePopup();
});

const splash = create("p", "splash");
splash.hidden = true;
billContainer?.appendChild(splash);

function loadSplash(product) {
  const message = product["special-message"];
  splash.hidden = !message;
  if (!message) return;

  splash.textContent = message;
  splash.classList.remove("pop");
  void splash.offsetWidth;
  splash.classList.add("pop");
}

function renderPreview(product) {
  const imgs = (product["preview-img"] || []).filter(Boolean);
  if (imgs.length === 0) imgs.push(product["main-img"] || NO_IMG);

  previewBox.replaceChildren();

  for (const src of imgs) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = product.name;
    img.addEventListener("click", () => openPopup(src, product.name));
    previewBox.appendChild(img);
  }
}

function loadDesc(product) {
  descriptionText.replaceChildren();

  for (const text of product.description) {
    const p = document.createElement("p");
    p.textContent = text;
    descriptionText.appendChild(p);
  }
}

function loadProduct() {
  const product = productInfo[productSelector.value];

  topImg.src = product["main-img"] || NO_IMG;
  topImg.alt = product.name;
  priceText.textContent = formatPrice(product.price);

  renderPreview(product);
  loadDesc(product);
  loadSplash(product);
}

function buildServiceCard(id, service) {
  const card = create("div", "service-card");

  if (service.badge) card.append(create("span", "badge", service.badge));

  const head = create("div", "head");
  head.append(
    create("p", "", "HPiwf"),
    create("h2", "", service.name),
    create("i", "", service.overview)
  );

  const price = create("div", "price");
  const value = create("i", "", formatPrice(service.price));
  if (service.unit) value.append(create("small", "", " " + service.unit));
  price.append(create("span", "", "Price:"), value);

  const body = create("div", "body");

  const desc = create("div", "desc");
  for (const text of service.description) desc.append(create("p", "", text));
  body.append(desc);

  if (service.perks?.length) {
    const perks = create("ul", "perks");
    for (const text of service.perks) perks.append(create("li", "", text));
    body.append(perks);
  }

  if (service.note) body.append(create("p", "note", service.note));

  const button = create("button", "subscribe", "Subscribe");
  button.dataset.service = id;
  body.append(button);

  card.append(head, price, body);
  return card;
}

function loadServices() {
  serviceList.replaceChildren();
  for (const [id, service] of Object.entries(serviceInfo)) {
    serviceList.appendChild(buildServiceCard(id, service));
  }
}

if (productInfo && productSelector) {
  loadOpts();
  loadProduct();
  productSelector.addEventListener("change", loadProduct);
}

if (serviceInfo && serviceList) {
  loadServices();
}
