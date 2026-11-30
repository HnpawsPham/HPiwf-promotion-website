async function loadProductInfo() {
  try {
    const res = await fetch("./product-info.json");
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  }
  catch (err) {
    console.error(err);
    return null;
  }
}

const NO_IMG = "./assets/tmp.png";

const productSelector = document.getElementById("product-selection");
const topImg = document.querySelector("#bill-container .top img");
const priceText = document.querySelector("#bill-container .price i");
const previewBox = document.querySelector("#bill-container .preview");
const descriptionText = document.querySelector("#bill-container .info .desc");

const productInfo = await loadProductInfo();

function formatPrice(value) {
  return value.toLocaleString("vi-VN") + "₫";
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
}

if (productInfo && productSelector) {
  loadOpts();
  loadProduct();
  productSelector.addEventListener("change", loadProduct);
}
