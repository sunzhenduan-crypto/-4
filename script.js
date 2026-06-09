const progress = document.querySelector(".scroll-progress");
const reveals = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll(".counter");
const navLinks = document.querySelectorAll(".nav a");
const videoModal = document.getElementById("videoModal");
const modalVideo = document.getElementById("modalVideo");
const videoTitle = document.getElementById("videoTitle");
const imageModal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const imageTitle = document.getElementById("imageTitle");
const articleModal = document.getElementById("articleModal");

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progress.style.width = `${Math.min(1, Math.max(0, ratio)) * 100}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

reveals.forEach((item) => revealObserver.observe(item));

let countersStarted = false;
function startCounters() {
  if (countersStarted) return;
  countersStarted = true;
  counters.forEach((counter) => {
    const target = Number(counter.dataset.target || 0);
    const start = performance.now();
    const duration = 1000;

    function tick(now) {
      const progressValue = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progressValue, 3);
      counter.textContent = (target * eased).toFixed(1);
      if (progressValue < 1) requestAnimationFrame(tick);
      else counter.textContent = target.toFixed(1);
    }

    requestAnimationFrame(tick);
  });
}

const statObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      startCounters();
      statObserver.disconnect();
    }
  },
  { threshold: 0.35 }
);

document.querySelectorAll(".hero-stats").forEach((item) => statObserver.observe(item));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
);

["videos", "photos", "cooking", "news", "classroom"].forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

function openDialog(dialog) {
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog) {
  if (dialog.open && typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function openVideo(src, title) {
  modalVideo.pause();
  modalVideo.src = src;
  videoTitle.textContent = title || "作品播放";
  openDialog(videoModal);
  modalVideo.play().catch(() => {});
}

document.querySelectorAll(".video-card, .video-jump").forEach((card) => {
  const preview = card.querySelector("video");

  card.addEventListener("mouseenter", () => {
    if (!preview) return;
    preview.currentTime = Math.min(preview.duration || 0, 0.1);
    preview.play().catch(() => {});
  });

  card.addEventListener("mouseleave", () => {
    if (!preview) return;
    preview.pause();
  });

  card.addEventListener("click", () => {
    openVideo(card.dataset.video, card.dataset.title);
  });
});

document.querySelector("[data-close-video]").addEventListener("click", () => closeDialog(videoModal));

videoModal.addEventListener("close", () => {
  modalVideo.pause();
  modalVideo.removeAttribute("src");
  modalVideo.load();
});

function openImage(src, title) {
  modalImage.src = src;
  modalImage.alt = title || "作品图片";
  imageTitle.textContent = title || "图片浏览";
  openDialog(imageModal);
}

document.querySelectorAll(".image-open").forEach((item) => {
  item.addEventListener("click", () => openImage(item.dataset.image, item.dataset.title));
});

document.querySelector("[data-close-image]").addEventListener("click", () => closeDialog(imageModal));

imageModal.addEventListener("close", () => {
  modalImage.removeAttribute("src");
});

document.querySelector("[data-open-article]").addEventListener("click", () => openDialog(articleModal));
document.querySelector("[data-close-article]").addEventListener("click", () => closeDialog(articleModal));

[videoModal, imageModal, articleModal].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
});

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".lesson-panel");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.dataset.tab;

    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });

    panels.forEach((panel) => {
      const active = panel.dataset.panel === key;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
  });
});
