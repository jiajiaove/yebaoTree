"use strict";

// Polaroid memories of 叶宝 hang on the photon tree, then drift into the galaxy.
const MemoryPhotos = (() => {
  const catalog = [
    { id: "bridal-window", file: "bridal-window.jpg", caption: "白纱窗边" },
    { id: "birthday-cake", file: "birthday-cake.jpg", caption: "生日蛋糕" },
    { id: "mint-fan", file: "mint-fan.jpg", caption: "薄荷小风扇" },
    { id: "garden-plaid", file: "garden-plaid.jpg", caption: "花园格裙" },
    { id: "garden-fern", file: "garden-fern.jpg", caption: "蕨叶旁边" },
    { id: "flower-bench", file: "flower-bench.jpg", caption: "花墙长椅" },
    { id: "flower-bench-wide", file: "flower-bench-wide.jpg", caption: "花墙前面" },
    { id: "straw-hat-table", file: "straw-hat-table.jpg", caption: "草帽餐桌" },
    { id: "straw-hat-hands", file: "straw-hat-hands.jpg", caption: "草帽俏皮" },
    { id: "brick-smile", file: "brick-smile.jpg", caption: "砖墙浅笑" },
    { id: "tea-house", file: "tea-house.jpg", caption: "喝茶小馆" },
    { id: "orange-tree", file: "orange-tree.jpg", caption: "橘子树下" },
    { id: "maple-leaf", file: "maple-leaf.jpg", caption: "枫叶秋日" },
  ];

  const slots = catalog.map((photo, i) => {
    const ring = i % 3;
    const members = catalog
      .map((_, idx) => idx)
      .filter((idx) => idx % 3 === ring);
    const spoke = members.indexOf(i);
    const y = [0.27, 0.49, 0.73][ring];
    const angle =
      (spoke / members.length) * Math.PI * 2 + ring * 0.58 + 0.18;
    const radius = 0.078 + 0.205 * y;
    return {
      ...photo,
      index: i,
      x: Math.sin(angle) * radius,
      y,
      z: Math.cos(angle) * radius,
      tilt: ((i % 5) - 2) * 0.045,
      phase: i * 0.73,
    };
  });

  const images = new Map();
  const fullImages = new Map();
  const hits = [];
  let ready = 0;
  let viewer = null;
  let viewerIndex = 0;
  let basePath = "./assets/photos/";
  const photoVersion = "3";

  function resolveBase() {
    const script = document.querySelector('script[src*="memories.js"]');
    if (script) {
      try {
        return new URL("../assets/photos/", script.src).href;
      } catch {}
    }
    return new URL("./assets/photos/", document.baseURI).href;
  }

  function photoUrl(file, thumb) {
    return (
      basePath +
      (thumb ? "thumbs/" : "") +
      file +
      "?v=" +
      photoVersion
    );
  }

  function load() {
    basePath = resolveBase();
    for (const photo of catalog) {
      if (images.has(photo.id)) continue;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        ready++;
      };
      img.src = photoUrl(photo.file, true);
      images.set(photo.id, img);
    }
  }

  function loadFull(photo) {
    if (fullImages.has(photo.id)) return fullImages.get(photo.id);
    const img = new Image();
    img.decoding = "async";
    img.src = photoUrl(photo.file, false);
    fullImages.set(photo.id, img);
    return img;
  }

  function cover(ctx, img, x, y, w, h) {
    const ir = img.naturalWidth / img.naturalHeight;
    const r = w / h;
    let sx = 0,
      sy = 0,
      sw = img.naturalWidth,
      sh = img.naturalHeight;
    if (ir > r) {
      sw = img.naturalHeight * r;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / r;
      sy = Math.max(0, (img.naturalHeight - sh) * 0.18);
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawPolaroid(ctx, img, x, y, width, height, tilt, opacity, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.globalAlpha = opacity;
    ctx.shadowColor = "rgba(2, 8, 16, 0.55)";
    ctx.shadowBlur = 16 * glow;
    ctx.shadowOffsetY = 5;
    const pad = width * 0.07;
    const foot = height * 0.13;
    roundRect(ctx, -width / 2, -height / 2, width, height, 3.2);
    ctx.fillStyle = "#f3eee3";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    roundRect(
      ctx,
      -width / 2 + pad,
      -height / 2 + pad,
      width - pad * 2,
      height - pad - foot,
      1.6,
    );
    ctx.clip();
    if (img && img.complete && img.naturalWidth) {
      cover(
        ctx,
        img,
        -width / 2 + pad,
        -height / 2 + pad,
        width - pad * 2,
        height - pad - foot,
      );
    } else {
      ctx.fillStyle = "#1a2733";
      ctx.fillRect(
        -width / 2 + pad,
        -height / 2 + pad,
        width - pad * 2,
        height - pad - foot,
      );
    }
    ctx.restore();
    ctx.strokeStyle = "rgba(255, 226, 176, 0.72)";
    ctx.lineWidth = 1;
    roundRect(
      ctx,
      -width / 2 + 0.5,
      -height / 2 + 0.5,
      width - 1,
      height - 1,
      3.2,
    );
    ctx.stroke();
    const shine = ctx.createLinearGradient(
      -width / 2,
      -height / 2,
      width / 2,
      height / 2,
    );
    shine.addColorStop(0, "rgba(255,255,255,0.18)");
    shine.addColorStop(0.35, "rgba(255,255,255,0)");
    shine.addColorStop(1, "rgba(255,214,150,0.08)");
    ctx.fillStyle = shine;
    roundRect(ctx, -width / 2, -height / 2, width, height, 3.2);
    ctx.fill();
    ctx.restore();
  }

  function hangString(ctx, x, y, length, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = "rgba(232, 206, 150, 0.78)";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(x, y - length);
    ctx.quadraticCurveTo(x + 1.4, y - length * 0.45, x, y);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 226, 170, 0.9)";
    ctx.beginPath();
    ctx.arc(x, y - length, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function treePoint(box, slot, state) {
    const sway =
      Math.sin(state.time * 0.7 + slot.phase) * 0.012 * (state.motion || 1);
    return projectCeremony(box, slot.x + sway, slot.y, slot.z, state.angle);
  }

  function galaxyPoint(box, slot, state) {
    const turn =
      (state.skyTurn || 0) + slot.index * ((Math.PI * 2) / slots.length);
    const rx = Math.min(box.w * 0.34, box.tall * 0.52);
    const ry = Math.min(box.h * 0.2, box.tall * 0.28);
    const bob =
      Math.sin(state.time * 0.55 + slot.phase) * 8 * (state.motion || 1);
    return {
      x: box.cx + Math.cos(turn) * rx,
      y: box.top + box.tall * 0.46 + Math.sin(turn) * ry + bob,
      z: Math.sin(turn),
    };
  }

  function draw(ctx, box, state) {
    load();
    hits.length = 0;
    if (!state.crown) return;
    const dive = box.camera?.dive || 0;
    if (dive > 0.18) return;
    const growth = state.growth || 0;
    const appear = Night.smooth(0.62, 0.9, growth);
    if (appear <= 0.01) return;
    const scatter = state.scatter || 0;
    const unit = Night.clamp(box.tall / 620, 0.78, 1.28);
    const drawn = slots
      .map((slot) => {
        const hung = treePoint(box, slot, state);
        const floated = galaxyPoint(box, slot, state);
        const mix = Night.smooth(0.08, 0.92, scatter);
        return {
          slot,
          x: Night.mix(hung.x, floated.x, mix),
          y: Night.mix(hung.y, floated.y, mix),
          z: Night.mix(hung.z, floated.z, mix),
        };
      })
      .sort((a, b) => a.z - b.z);

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    for (const item of drawn) {
      const { slot, x, y, z } = item;
      const depth = Night.smooth(-0.28, 0.34, z);
      const width = (scatter > 0.45 ? 78 : 58) * unit * (0.78 + 0.34 * depth);
      const height = width * 1.22;
      const opacity = appear * (0.46 + 0.54 * depth) * (1 - dive);
      if (opacity < 0.05) continue;
      const tilt =
        slot.tilt +
        Math.sin(state.time * 0.62 + slot.phase) * 0.035 * (state.motion || 1) +
        z * 0.08;
      if (scatter < 0.55)
        hangString(ctx, x, y - height / 2, 11 * unit, opacity * (1 - scatter));
      Night.glow(
        ctx,
        x,
        y,
        width * 0.72,
        height * 0.62,
        Night.gold,
        0.16 * opacity,
      );
      drawPolaroid(
        ctx,
        images.get(slot.id),
        x,
        y,
        width,
        height,
        tilt,
        opacity,
        0.7 + 0.3 * depth,
      );
      hits.push({
        index: slot.index,
        x,
        y,
        w: width * 1.08,
        h: height * 1.08,
        z,
        opacity,
      });
    }
    ctx.restore();
  }

  function hit(x, y) {
    let best = null;
    for (const item of hits) {
      if (item.opacity < 0.22) continue;
      if (
        Math.abs(x - item.x) <= item.w / 2 &&
        Math.abs(y - item.y) <= item.h / 2
      ) {
        if (!best || item.z > best.z) best = item;
      }
    }
    return best;
  }

  function ensureViewer() {
    if (viewer) return viewer;
    viewer = document.getElementById("memory-view");
    if (!viewer) return null;
    viewer
      .querySelector("[data-memory-close]")
      ?.addEventListener("click", close);
    viewer
      .querySelector("[data-memory-prev]")
      ?.addEventListener("click", () => step(-1));
    viewer
      .querySelector("[data-memory-next]")
      ?.addEventListener("click", () => step(1));
    viewer.addEventListener("click", (e) => {
      if (e.target === viewer) close();
    });
    document.addEventListener("keydown", (e) => {
      if (!viewer.open) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    return viewer;
  }

  function paintViewer() {
    const dialog = ensureViewer();
    if (!dialog) return;
    const photo = catalog[viewerIndex];
    const img = dialog.querySelector("img");
    const caption = dialog.querySelector("[data-memory-caption]");
    const thumb = images.get(photo.id);
    img.src = thumb?.src || photoUrl(photo.file, true);
    img.alt = photo.caption;
    caption.textContent =
      photo.caption + "  ·  " + (viewerIndex + 1) + " / " + catalog.length;
    const full = loadFull(photo);
    const showFull = () => {
      if (catalog[viewerIndex].id === photo.id) img.src = full.src;
    };
    if (full.complete && full.naturalWidth) showFull();
    else full.addEventListener("load", showFull, { once: true });
  }

  function open(index) {
    const dialog = ensureViewer();
    if (!dialog) return false;
    viewerIndex = ((index % catalog.length) + catalog.length) % catalog.length;
    paintViewer();
    if (!dialog.open) dialog.showModal();
    return true;
  }

  function close() {
    if (viewer?.open) viewer.close();
  }

  function step(delta) {
    viewerIndex = (viewerIndex + delta + catalog.length) % catalog.length;
    paintViewer();
  }

  function isOpen() {
    return !!viewer?.open;
  }

  load();
  return { draw, hit, open, close, isOpen, catalog };
})();

window.MemoryPhotos = MemoryPhotos;
