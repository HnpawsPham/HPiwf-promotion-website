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

const previewSection = document.getElementById("preview-section");
const productSelector = document.getElementById("product-selection");
const overviewText = previewSection.querySelector("i");

const mainPreviewImg = previewSection.querySelector(".img-preview").querySelector("img");
const previewQueue = previewSection.querySelector(".img-preview>.queue");
const featureRow = previewSection.querySelector(".feature-row");

const productInfo = await loadProductInfo();

// LOAD PRODUCT PREVIEW
function loadFeatureRow(curProduct){
    const features = productInfo[curProduct].features;
    featureRow.replaceChildren();

    overviewText.innerHTML = productInfo[curProduct].overview;
    
    for(const [feat, imgUrl] of Object.entries(features)){
        let box = document.createElement("div");
        box.classList.add("box");
        
        let img = document.createElement("img");
        img.src = imgUrl;
        box.appendChild(img);

        let name = document.createElement("p");
        name.innerHTML = feat;
        box.appendChild(name);

        featureRow.appendChild(box);
    }
}

function handleProductChange() {
  loadFeatureRow(productSelector.value);
}

if (productInfo && productSelector) {
  loadFeatureRow(productSelector.value);
  productSelector.addEventListener("change", handleProductChange);
}