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

const FALLBACK_IMG = "./assets/tmp.png";

const previewSection = document.getElementById("preview-section");
const productSelector = document.getElementById("product-selection");
const overviewText = previewSection.querySelector("i");

const mainPreviewImg = previewSection.querySelector(".img-preview>img");
const previewQueue = previewSection.querySelector(".img-preview>.queue");
const featureRow = previewSection.querySelector(".feature-row");

const productInfo = await loadProductInfo();

// LOAD CHOSEN PREVIEW INFO
function loadFeatureRow(curProduct) {
    const features = productInfo[curProduct].features;
    featureRow.replaceChildren();

    overviewText.innerHTML = productInfo[curProduct].overview;

    for (const [feat, imgUrl] of Object.entries(features)) {
        const box = document.createElement("div");
        box.classList.add("box");

        const img = document.createElement("img");
        img.src = imgUrl;
        box.appendChild(img);

        const name = document.createElement("p");
        name.innerHTML = feat;
        box.appendChild(name);

        featureRow.appendChild(box);
    }
}

function setMainPreview(src) {
    mainPreviewImg.src = src;
    for (const img of previewQueue.querySelectorAll("img")) {
        img.classList.toggle("active", img.getAttribute("src") === src);
    }
}

function loadPreviewImages(curProduct) {
    const product = productInfo[curProduct];
    const queueImages = product["preview-img"] || [];

    previewQueue.replaceChildren();

    for (const src of queueImages) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = product.name;
        img.addEventListener("click", () => setMainPreview(src));
        previewQueue.appendChild(img);
    }

    mainPreviewImg.alt = product.name;
    setMainPreview(product["main-img"] || queueImages[0] || FALLBACK_IMG);
}

function loadProduct(curProduct) {
    loadFeatureRow(curProduct);
    loadPreviewImages(curProduct);
}

function handleProductChange() {
    loadProduct(productSelector.value);
}

if (productInfo && productSelector) {
    loadProduct(productSelector.value);
    productSelector.addEventListener("change", handleProductChange);
}