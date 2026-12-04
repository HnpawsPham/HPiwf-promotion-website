const COMMENT_JSON_URL = "./comments.json";
const SPEED = 40;
const RESUME_DELAY = 1000;

const rows = document.querySelectorAll("#comments .row");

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

function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function buildCard(item) {
    const card = create("figure", "t-card");

    card.append(create("span", "quote-mark", "“"));

    if (item.rating) {
        const stars = Math.max(0, Math.min(5, Math.round(item.rating)));
        card.append(create("div", "stars", "★".repeat(stars) + "☆".repeat(5 - stars)));
    }

    card.append(create("blockquote", "", item.comment));

    const author = create("figcaption", "");
    author.append(create("b", "", item.name));
    if (item.role) author.append(create("span", "", item.role));
    card.append(author);

    return card;
}

function fillRow(row, items) {
    const track = row.querySelector(".track");
    track.replaceChildren();

    const group = create("div", "group");
    items.forEach((item) => group.append(buildCard(item)));

    while (group.children.length < 6) {
        items.forEach((item) => group.append(buildCard(item)));
    }

    const clone = group.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.append(group, clone);

    return group;
}

function autoScroll(row, group, direction) {
    let loop = group.getBoundingClientRect().width;
    let pos = direction > 0 ? 0 : loop;
    let hovering = false;
    let userActive = false;
    let resumeTimer = null;
    let last = performance.now();

    let dragging = false;
    let dragStartX = 0;
    let dragStartPos = 0;

    const wrap = (value) => {
        if (loop <= 0) return 0;
        return ((value % loop) + loop) % loop;
    };

    const holdUser = () => {
        userActive = true;
        clearTimeout(resumeTimer);
    };

    const releaseUser = () => {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
            userActive = false;
            pos = wrap(row.scrollLeft);
        }, RESUME_DELAY);
    };

    row.style.scrollBehavior = "auto";
    row.scrollLeft = pos;

    row.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "mouse") hovering = true;
    });

    row.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "mouse") hovering = false;
    });

    row.addEventListener("touchstart", holdUser, { passive: true });
    row.addEventListener("touchend", releaseUser, { passive: true });

    row.addEventListener("wheel", () => {
        holdUser();
        releaseUser();
    }, { passive: true });

    row.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse") return;
        dragging = true;
        dragStartX = e.clientX;
        dragStartPos = row.scrollLeft;
        row.classList.add("dragging");
        row.setPointerCapture(e.pointerId);
        holdUser();
    });

    row.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        row.scrollLeft = dragStartPos - (e.clientX - dragStartX);
    });

    const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        row.classList.remove("dragging");
        releaseUser();
    };

    row.addEventListener("pointerup", endDrag);
    row.addEventListener("pointercancel", endDrag);

    row.addEventListener("scroll", () => {
        if (!userActive) return;
        const before = row.scrollLeft;
        const fixed = wrap(before);
        if (Math.abs(fixed - before) > 1) {
            row.scrollLeft = fixed;
            if (dragging) dragStartPos += fixed - before;
        }
        pos = fixed;
    });

    window.addEventListener("resize", () => {
        loop = group.getBoundingClientRect().width;
        pos = wrap(pos);
    });

    const tick = (now) => {
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;

        if (loop <= 0) loop = group.getBoundingClientRect().width;

        if (!hovering && !userActive && !document.hidden && loop > 0) {
            pos = wrap(pos + direction * SPEED * dt);
            row.scrollLeft = pos;
        }

        requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
}

const data = await loadJSON(COMMENT_JSON_URL);

if (data && data.length && rows.length) {
    const half = Math.ceil(data.length / 2);
    const parts = rows.length > 1 && data.length > 1
        ? [data.slice(0, half), data.slice(half)]
        : [data, data];

    rows.forEach((row, i) => {
        const group = fillRow(row, parts[i] || data);
        requestAnimationFrame(() => autoScroll(row, group, i % 2 === 0 ? 1 : -1));
    });
}
