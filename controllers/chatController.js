// Lesson 30: socket.io listeners. main.js calls this with the io object:
//   require("./controllers/chatController")(io)
module.exports = (io) => {
  // "connection" fires each time a browser opens the chat page;
  // "client" is the socket of that one browser
  io.on("connection", (client) => {
    console.log("new connection");

    client.on("disconnect", () => {
      console.log("user disconnected");
    });

    // The browser emits "message" when its form is sent. The book sends back the
    // fixed text "Hello"; here the real text is sent back to everybody connected.
    client.on("message", (data) => {
      const content = data && typeof data.content === "string" ? data.content.trim() : "";
      if (!content) return;
      io.emit("message", {
        content: content.slice(0, 500), // limit the length
        sentAt: new Date().toISOString() // "Try this": a time stamp
      });
    });
  });
};
