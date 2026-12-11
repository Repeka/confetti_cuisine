// Runs in the browser (client side) on every page.
document.addEventListener("DOMContentLoaded", () => {
  // Underline the nav link of the page you are on
  const here = window.location.pathname;
  document.querySelectorAll(".navbar a").forEach((link) => {
    if (link.getAttribute("href") === here) {
      link.style.textDecoration = "underline";
    }
  });

  setUpCoursesModal();
  setUpChat();
});

// ---- Lessons 26-29: courses window filled with AJAX ----
// AJAX = ask the server for data in the background, without reloading the page.
function setUpCoursesModal() {
  const button = document.getElementById("modal-button");
  const modal = document.getElementById("courses-modal");
  if (!button || !modal) return;
  const body = modal.querySelector(".modal-body");

  // Build the page text with textContent (not innerHTML) so course text can never run as HTML
  const addMessage = (text) => {
    const p = document.createElement("p");
    p.textContent = text;
    body.appendChild(p);
  };

  const showCourse = (course) => {
    const item = document.createElement("div");
    item.className = "modal-course";

    const title = document.createElement("span");
    title.className = "course-title";
    title.textContent = course.title;

    // The button says "Join" or "Joined" depending on the joined flag from the server
    const joinButton = document.createElement("button");
    joinButton.type = "button";
    joinButton.dataset.id = course._id;
    joinButton.className = course.joined ? "joined-button" : "join-button";
    joinButton.textContent = course.joined ? "Joined" : "Join";
    joinButton.addEventListener("click", () => joinCourse(joinButton));

    const description = document.createElement("div");
    description.className = "course-description";
    description.textContent = course.description;

    item.append(title, joinButton, description);
    body.appendChild(item);
  };

  const joinCourse = async (joinButton) => {
    if (joinButton.classList.contains("joined-button")) return; // already joined
    try {
      // POST because joining changes data
      const response = await fetch(`/api/courses/${joinButton.dataset.id}/join`, { method: "POST" });
      const results = await response.json();
      if (results.data && results.data.success) {
        joinButton.textContent = "Joined";
        joinButton.classList.add("joined-button");
        joinButton.classList.remove("join-button");
      } else {
        joinButton.textContent = "Try again";
      }
    } catch (error) {
      joinButton.textContent = "Try again";
    }
  };

  button.addEventListener("click", async () => {
    body.textContent = ""; // clear the old content
    modal.showModal();
    try {
      const response = await fetch("/api/courses");
      const results = await response.json();
      if (response.status === 401) {
        addMessage("Please log in to see the courses and join them.");
        return;
      }
      const courses = results.data && results.data.courses;
      if (!courses || courses.length === 0) {
        addMessage("No courses yet.");
        return;
      }
      courses.forEach(showCourse);
    } catch (error) {
      addMessage("Could not load the courses. Please try again.");
    }
  });
}

// ---- Lesson 30: live chat with socket.io ----
function setUpChat() {
  const form = document.getElementById("chatForm");
  if (!form || typeof io === "undefined") return; // not the chat page

  const input = document.getElementById("chat-input");
  const chat = document.getElementById("chat");
  const socket = io(); // opens the connection to the server

  // Send the text to the server instead of submitting the form normally
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const content = input.value.trim();
    if (!content) return;
    socket.emit("message", { content: content });
    input.value = "";
  });

  // The server sends every message to everybody; show the newest at the top
  socket.on("message", (message) => {
    const item = document.createElement("li");
    const time = new Date(message.sentAt).toLocaleTimeString();
    item.textContent = `${time}  ${message.content}`; // textContent: no HTML injection
    chat.prepend(item);
  });
}
