const $ = selector => document.querySelector(selector);

export function drawConnections() {
  if ($("#board-view").hidden) return;
  const board = $("#board-grid"),
    root = board.getBoundingClientRect(),
    cards = board.querySelectorAll(".node-card");
  const w = board.clientWidth,
    h = board.clientHeight,
    svg = $("#connections");
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  let paths = "";
  for (let i = 0; i < cards.length - 1; i++) {
    const a = cards[i].getBoundingClientRect(),
      b = cards[i + 1].getBoundingClientRect();
    const sameRow = Math.abs(a.top - b.top) < 30;
    let d;
    if (sameRow) {
      const x1 = a.right - root.left - 2,
        y1 = a.top - root.top + a.height * 0.48,
        x2 = b.left - root.left + 2,
        y2 = b.top - root.top + b.height * 0.48;
      d = `M${x1} ${y1} C${(x1 + x2) / 2} ${y1 - 10},${(x1 + x2) / 2} ${y2 + 10},${x2} ${y2}`;
    } else {
      const x1 = a.left - root.left + a.width * 0.5,
        y1 = a.bottom - root.top - 1,
        x2 = b.left - root.left + b.width * 0.5,
        y2 = b.top - root.top + 1,
        mid = (y1 + y2) / 2;
      d = `M${x1} ${y1} L${x1} ${mid - 4} Q${x1} ${mid} ${x1 - 5} ${mid} L${x2 + 5} ${mid} Q${x2} ${mid} ${x2} ${mid + 4} L${x2} ${y2}`;
    }
    paths += `<path d="${d}" fill="none" stroke="var(--purple)" stroke-width="1.1" stroke-dasharray="3 4" opacity=".72" marker-end="url(#sequence-arrow)"/>`;
  }
  svg.innerHTML = `<defs><marker id="sequence-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5" fill="none" stroke="var(--purple)"/></marker></defs>${paths}`;
}

export function bindPhotoZoom(assets) {
  const zoomDialog = $("#zoom-dialog"),
    zoomViewport = $("#zoom-viewport"),
    zoomImage = $("#zoom-image"),
    zoomLevel = $("#zoom-level");
  let zoomScale = 1,
    zoomX = 0,
    zoomY = 0,
    zoomDrag = null,
    zoomPinch = null;
  const zoomPointers = new Map(),
    zoomMin = 0.5,
    zoomMax = 8;
  function paintZoom() {
    zoomImage.style.transform =
      "translate3d(" + zoomX + "px," + zoomY + "px,0) scale(" + zoomScale + ")";
    zoomLevel.textContent = Math.round(zoomScale * 100) + "%";
    zoomViewport.classList.toggle("is-zoomed", zoomScale > 1);
    zoomViewport.classList.toggle("is-dragging", !!zoomDrag);
    $("[data-zoom-out]").disabled = zoomScale <= zoomMin;
    $("[data-zoom-in]").disabled = zoomScale >= zoomMax;
  }
  function resetZoom() {
    zoomScale = 1;
    zoomX = 0;
    zoomY = 0;
    zoomDrag = null;
    zoomPinch = null;
    zoomPointers.clear();
    paintZoom();
  }
  function scaleZoom(next, anchorX, anchorY) {
    const stage = zoomViewport.getBoundingClientRect(),
      old = zoomScale,
      nextScale = Math.min(zoomMax, Math.max(zoomMin, next));
    if (anchorX != null && anchorY != null) {
      const px = anchorX - (stage.left + stage.width / 2),
        py = anchorY - (stage.top + stage.height / 2);
      zoomX = px - (px - zoomX) * (nextScale / old);
      zoomY = py - (py - zoomY) * (nextScale / old);
    }
    zoomScale = nextScale;
    paintZoom();
  }
  function zoomAtCenter(factor) {
    const r = zoomViewport.getBoundingClientRect();
    scaleZoom(zoomScale * factor, r.left + r.width / 2, r.top + r.height / 2);
  }
  $("#reader-content").addEventListener("click", (e) => {
    const b = e.target.closest("[data-zoom]");
    if (!b) return;
    const a = assets[b.dataset.zoom];
    if (!a) return;
    zoomImage.src = a.data;
    zoomImage.alt = a.alt || a.caption || a.name;
    $("#zoom-caption").textContent = [a.caption, a.credit]
      .filter(Boolean)
      .join(" · ");
    resetZoom();
    zoomDialog.showModal();
  });
  $("[data-zoom-in]").addEventListener("click", () => zoomAtCenter(1.25));
  $("[data-zoom-out]").addEventListener("click", () => zoomAtCenter(1 / 1.25));
  $("[data-zoom-reset]").addEventListener("click", resetZoom);
  zoomViewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      scaleZoom(
        zoomScale * (e.deltaY < 0 ? 1.15 : 1 / 1.15),
        e.clientX,
        e.clientY,
      );
    },
    { passive: false },
  );
  zoomViewport.addEventListener("pointerdown", (e) => {
    zoomViewport.setPointerCapture(e.pointerId);
    zoomPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zoomPointers.size === 2) {
      const [a, b] = [...zoomPointers.values()];
      zoomPinch = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        scale: zoomScale,
        x: zoomX,
        y: zoomY,
        centerX: (a.x + b.x) / 2,
        centerY: (a.y + b.y) / 2,
      };
      zoomDrag = null;
    } else if (zoomPointers.size === 1 && zoomScale > 1)
      zoomDrag = {
        pointer: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        x: zoomX,
        y: zoomY,
      };
    paintZoom();
  });
  zoomViewport.addEventListener("pointermove", (e) => {
    if (!zoomPointers.has(e.pointerId)) return;
    zoomPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zoomPointers.size >= 2 && zoomPinch) {
      const [a, b] = [...zoomPointers.values()],
        distance = Math.hypot(a.x - b.x, a.y - b.y),
        centerX = (a.x + b.x) / 2,
        centerY = (a.y + b.y) / 2,
        rect = zoomViewport.getBoundingClientRect(),
        cx = rect.left + rect.width / 2,
        cy = rect.top + rect.height / 2,
        next = Math.min(
          zoomMax,
          Math.max(
            zoomMin,
            (zoomPinch.scale * distance) / Math.max(1, zoomPinch.distance),
          ),
        );
      zoomX =
        centerX -
        cx -
        (zoomPinch.centerX - cx - zoomPinch.x) * (next / zoomPinch.scale);
      zoomY =
        centerY -
        cy -
        (zoomPinch.centerY - cy - zoomPinch.y) * (next / zoomPinch.scale);
      zoomScale = next;
      paintZoom();
    } else if (zoomDrag?.pointer === e.pointerId) {
      zoomX = zoomDrag.x + e.clientX - zoomDrag.startX;
      zoomY = zoomDrag.y + e.clientY - zoomDrag.startY;
      paintZoom();
    }
  });
  function releaseZoomPointer(e) {
    zoomPointers.delete(e.pointerId);
    zoomDrag = null;
    zoomPinch = null;
    if (zoomPointers.size === 1 && zoomScale > 1) {
      const [id, p] = [...zoomPointers.entries()][0];
      zoomDrag = { pointer: id, startX: p.x, startY: p.y, x: zoomX, y: zoomY };
    }
    paintZoom();
  }
  zoomViewport.addEventListener("pointerup", releaseZoomPointer);
  zoomViewport.addEventListener("pointercancel", releaseZoomPointer);
  zoomViewport.addEventListener("dblclick", (e) => {
    const r = zoomViewport.getBoundingClientRect();
    scaleZoom(
      zoomScale > 1 ? 1 : 2,
      e.clientX || r.left + r.width / 2,
      e.clientY || r.top + r.height / 2,
    );
  });
  zoomDialog.addEventListener("keydown", (e) => {
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomAtCenter(1.25);
    } else if (e.key === "-") {
      e.preventDefault();
      zoomAtCenter(1 / 1.25);
    } else if (e.key === "0") {
      e.preventDefault();
      resetZoom();
    }
  });
  zoomDialog.addEventListener("close", resetZoom);
}
