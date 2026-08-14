// ==========================================
// SESSION
// ==========================================

function createSessionId() {
    return crypto.randomUUID();
}


if (!localStorage.getItem("session_id")) {

    localStorage.setItem(
        "session_id",
        createSessionId()
    );

}


// ==========================================
// SEND MESSAGE
// ==========================================

async function sendMessage() {

    const input =
        document.getElementById("message");

    const message =
        input.value.trim();

    if (!message) {
        return;
    }


    // Remove welcome screen
    const welcome =
        document.querySelector(".welcome");

    if (welcome) {
        welcome.remove();
    }


    // Add user message
    addMessage(
        message,
        "user"
    );


    // Clear input
    input.value = "";

    input.style.height = "auto";


    // Disable button
    const sendButton =
        document.getElementById("send-button");

    sendButton.disabled = true;


    // Show typing indicator
    const typing =
        showTyping();


    try {

        const response =
            await fetch(
                "/chat",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            {
                                session_id:
                                    localStorage.getItem(
                                        "session_id"
                                    ),

                                message: message
                            }
                        )
                }
            );


        if (!response.ok) {

            throw new Error(
                "Server error"
            );

        }


        const data =
            await response.json();


        // Remove typing indicator
        typing.remove();


        // Add AI response
        addMessage(
            data.response,
            "bot"
        );


    } catch (error) {

        typing.remove();


        addMessage(
            "Sorry, something went wrong. Please try again.",
            "bot"
        );


        console.error(
            error
        );

    }


    // Enable button
    sendButton.disabled = false;

    input.focus();

}


// ==========================================
// ADD MESSAGE
// ==========================================

function addMessage(
    text,
    type
) {

    const box =
        document.getElementById(
            "chat-box"
        );


    const messageDiv =
        document.createElement(
            "div"
        );


    messageDiv.className =
        `message ${type}`;


    const content =
        document.createElement(
            "div"
        );


    content.className =
        "message-content";


    content.innerText =
        text;


    messageDiv.appendChild(
        content
    );


    box.appendChild(
        messageDiv
    );


    // Smooth scroll
    box.scrollTo(
        {
            top: box.scrollHeight,
            behavior: "smooth"
        }
    );

}


// ==========================================
// TYPING INDICATOR
// ==========================================

function showTyping() {

    const box =
        document.getElementById(
            "chat-box"
        );


    const messageDiv =
        document.createElement(
            "div"
        );


    messageDiv.className =
        "message bot";


    const content =
        document.createElement(
            "div"
        );


    content.className =
        "message-content typing";


    content.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;


    messageDiv.appendChild(
        content
    );


    box.appendChild(
        messageDiv
    );


    box.scrollTop =
        box.scrollHeight;


    return messageDiv;

}


// ==========================================
// SUGGESTION BUTTONS
// ==========================================

function setMessage(
    text
) {

    const input =
        document.getElementById(
            "message"
        );


    input.value =
        text;


    input.focus();


}


// ==========================================
// ENTER TO SEND
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const input =
            document.getElementById(
                "message"
            );


        input.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Enter" &&
                    !event.shiftKey
                ) {

                    event.preventDefault();

                    sendMessage();

                }

            }
        );


        // Auto resize textarea
        input.addEventListener(
            "input",
            function () {

                this.style.height =
                    "auto";

                this.style.height =
                    Math.min(
                        this.scrollHeight,
                        130
                    ) + "px";

            }
        );

    }
);