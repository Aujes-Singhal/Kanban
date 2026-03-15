// State 
let dragSrcEl = null;
let dragSrcContainer = null;

//  Date in header 
const dateEl = document.getElementById("current-date");
if (dateEl) {
  dateEl.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

//  Helpers 
function formatDate(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function updateCount(container) {
  const id = container.classList[1]; // e.g. "todo-container"
  const badge = document.querySelector(`.card-count[data-container="${id}"]`);
  if (badge) badge.textContent = container.querySelectorAll(".card").length;
}

//  Card factory
function createCard() {
  const card = document.createElement("div");
  card.className =
    "card w-full bg-white border border-stone-200 rounded-xl p-3 select-none";
  card.draggable = true;

  card.innerHTML = `
    <div class="flex items-start justify-between gap-2 mb-2">
      <!-- drag handle -->
      <div
        class="drag-handle mt-0.5 cursor-grab active:cursor-grabbing text-stone-300 hover:text-stone-400 shrink-0 leading-none"
        title="Drag to reorder"
      >
        <svg width="12" height="16" viewBox="0 0 12 16" fill="currentColor">
          <circle cx="3" cy="3" r="1.5"/>  <circle cx="9" cy="3" r="1.5"/>
          <circle cx="3" cy="8" r="1.5"/>  <circle cx="9" cy="8" r="1.5"/>
          <circle cx="3" cy="13" r="1.5"/> <circle cx="9" cy="13" r="1.5"/>
        </svg>
      </div>

      <!-- title -->
      <input
        type="text"
        class="title flex-1 text-sm font-semibold text-stone-800 outline-none bg-transparent placeholder:text-stone-300 disabled:cursor-default"
        placeholder="Card title…"
        disabled
      />

      <!-- actions -->
      <div class="flex items-center gap-2 shrink-0 ml-1">
        <button class="delete-btn text-xs text-stone-300 hover:text-rose-400 transition-colors font-medium hidden">delete</button>
        <button class="edit-btn text-xs text-stone-400 hover:text-stone-700 transition-colors font-medium">Edit</button>
      </div>
    </div>

    <!-- description -->
    <input
      type="text"
      class="description w-full text-xs text-stone-400 outline-none bg-transparent placeholder:text-stone-300 disabled:cursor-default leading-relaxed"
      placeholder="Add a short description…"
      disabled
    />

    <!-- footer -->
    <div class="flex items-center justify-between mt-3 pt-2.5 border-t border-stone-100">
      <span class="createdat text-[10px] font-medium text-stone-300 mono tracking-wide">${formatDate(new Date())}</span>
      <input
        type="date"
        class="due text-[10px] text-stone-400 mono outline-none bg-transparent disabled:cursor-default"
        disabled
      />
    </div>
  `;

  //  Edit / Save toggle 
  const editBtn    = card.querySelector(".edit-btn");
  const deleteBtn  = card.querySelector(".delete-btn");
  const titleInput = card.querySelector(".title");
  const descInput  = card.querySelector(".description");
  const dueInput   = card.querySelector(".due");
  let editing = false;

  function setEditing(on) {
    editing = on;
    [titleInput, descInput, dueInput].forEach((el) => {
      el.disabled = !on;
    });

    if (on) {
      deleteBtn.classList.remove("hidden");
      titleInput.classList.add("border-b", "border-stone-200");
      descInput.classList.add("border-b", "border-stone-200");
      editBtn.textContent = "Save";
      editBtn.classList.add("text-blue-500", "hover:text-blue-700");
      editBtn.classList.remove("text-stone-400", "hover:text-stone-700");
      titleInput.focus();
    } else {
      deleteBtn.classList.add("hidden");
      titleInput.classList.remove("border-b", "border-stone-200");
      descInput.classList.remove("border-b", "border-stone-200");
      editBtn.textContent = "Edit";
      editBtn.classList.remove("text-blue-500", "hover:text-blue-700");
      editBtn.classList.add("text-stone-400", "hover:text-stone-700");
    }
  }

  editBtn.addEventListener("click", () => setEditing(!editing));

  deleteBtn.addEventListener("click", () => {
    // fade-out micro-animation
    card.style.transition = "opacity 0.15s, transform 0.15s";
    card.style.opacity = "0";
    card.style.transform = "scale(0.96)";
    setTimeout(() => {
      const parent = card.parentNode;
      card.remove();
      if (parent) updateCount(parent);
    }, 150);
  });

  //  Drag-and-drop
  card.addEventListener("dragstart", (e) => {
    dragSrcEl = card;
    dragSrcContainer = card.parentNode;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "card");
    setTimeout(() => {
      card.classList.add("opacity-40", "scale-95");
    }, 0);
  });

  card.addEventListener("dragend", () => {
    card.classList.remove("opacity-40", "scale-95");
    document
      .querySelectorAll(".card")
      .forEach((c) => c.classList.remove("ring-2", "ring-blue-300", "ring-offset-1"));
    dragSrcEl = null;
    dragSrcContainer = null;
    // Refresh all counts
    document.querySelectorAll(".card-container").forEach(updateCount);
  });

  card.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    document
      .querySelectorAll(".card")
      .forEach((c) => c.classList.remove("ring-2", "ring-blue-300", "ring-offset-1"));
    if (card !== dragSrcEl) {
      card.classList.add("ring-2", "ring-blue-300", "ring-offset-1");
    }
  });

  card.addEventListener("drop", (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragSrcEl && dragSrcEl !== card) {
      const container = card.parentNode;
      const allCards = [...container.querySelectorAll(".card")];
      const srcIdx = allCards.indexOf(dragSrcEl);
      const tgtIdx = allCards.indexOf(card);
      if (srcIdx < tgtIdx) {
        container.insertBefore(dragSrcEl, card.nextSibling);
      } else {
        container.insertBefore(dragSrcEl, card);
      }
      updateCount(container);
      if (dragSrcContainer && dragSrcContainer !== container) {
        updateCount(dragSrcContainer);
      }
    }
    card.classList.remove("ring-2", "ring-blue-300", "ring-offset-1");
  });

  return { card, setEditing };
}

//  Add button wiring
document.querySelectorAll(".add-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    const container = document.querySelector(`.${targetId}`);
    if (!container) return;

    const { card, setEditing } = createCard();

    // subtle entrance
    card.style.opacity = "0";
    card.style.transform = "translateY(8px)";
    container.appendChild(card);
    updateCount(container);

    requestAnimationFrame(() => {
      card.style.transition = "opacity 0.2s, transform 0.2s";
      card.style.opacity = "1";
      card.style.transform = "translateY(0)";
    });

    setEditing(true);
    container.scrollTop = container.scrollHeight;
  });
});

//  Container-level drag fallback
document.querySelectorAll(".card-container").forEach((container) => {
  container.addEventListener("dragover", (e) => e.preventDefault());

  container.addEventListener("drop", (e) => {
    e.preventDefault();
    if (dragSrcEl) {
      container.appendChild(dragSrcEl);
      dragSrcEl.classList.remove("opacity-40", "scale-95");
      updateCount(container);
      if (dragSrcContainer && dragSrcContainer !== container) {
        updateCount(dragSrcContainer);
      }
    }
  });
});