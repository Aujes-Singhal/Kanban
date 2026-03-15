// Card template factory
function createCard(
  title = "",
  description = "",
  createdAt = "",
  dueDate = ""
) {
  const card = document.createElement("div");
  card.className = "card w-full bg-white p-2 rounded";
  card.draggable = true;

  card.innerHTML = `
         
            <div class="flex items-center justify-between">
              <input type="text" class="title outline-none placeholder:text-gray-800/50" placeholder="Title" disabled>
               <div class="flex items-center justify-center gap-3">
                  <p class="delete-btn cursor-pointer">delete</p>
                  <p class="edit-btn cursor-pointer">edit</p>
               </div>
            </div>
            <input
              type="text"
              class="description w-full rounded mt-2 text-gray-900/60 font-semibold outline-none" placeholder="Description" disabled
            >
            <div class="flex items-center justify-between mt-3">
              <p class="createdat italic text-sm">${formatDate(new Date())}</p>
              <input type="date" class="due italic text-sm outline-none placeholder:text-gray-800/50" placeholder="Due Date" disabled>
            </div>
      
        `;

  // Edit toggle
  const editBtn = card.querySelector(".edit-btn");
  const deleteBtn = card.querySelector(".delete-btn");
  const due = card.querySelector(".due");
  const titleInput = card.querySelector(".title");
  const descInput = card.querySelector(".description");
  let editing = false;

  editBtn.addEventListener("click", () => {
    editing = !editing;
    if (editing) {
      titleInput.disabled = false;
      descInput.disabled = false;
      deleteBtn.textContent = "";
      due.disabled = false;
      titleInput.classList.add("cursor-text", "border-b", "border-gray-200");
      descInput.classList.add("cursor-text", "border-b", "border-gray-200");
      editBtn.textContent = "Save";
      editBtn.classList.add("text-blue-500", "hover:text-blue-700");
      titleInput.focus();
    } else {
      titleInput.disabled = true;
      descInput.disabled = true;
      deleteBtn.textContent = "delete";
      due.disabled = true;
      titleInput.classList.remove("cursor-text", "border-b", "border-gray-200");
      descInput.classList.remove("cursor-text", "border-b", "border-gray-200");
      editBtn.textContent = "Edit";
      editBtn.classList.remove("text-blue-500", "hover:text-blue-700");
    }
  });

  deleteBtn.addEventListener("click", () => {
    card.remove();
  });

  return card;
}

function formatDate(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

document.querySelector(".add-btn").addEventListener("click", () => {
  const cardContainer = document.querySelector(".card-container");
  const card = createCard();
  cardContainer.appendChild(card);

  // Auto-enter edit mode for new card
  const editBtn = card.querySelector(".edit-btn");
  editBtn.click();
});

const cardContainer = document.querySelector(".card-container");
const cards = document.querySelectorAll(".card");
cards.forEach((card) => {
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", card.id);
  });
});

cardContainer.addEventListener("dragover", (e) => {
  e.preventDefault();
});
cardContainer.addEventListener("drop", (e) => {
  e.preventDefault();

  const cardId = e.dataTransfer.getData("text/plain");

  const card = document.getElementById(cardId);

  cardContainer.appendChild(card);
});
