const snowContainer = document.getElementById("snow-container");

const snowflakeCount = 40;

function createSnowflake() {
    const snowflake = document.createElement("span");

    snowflake.classList.add("material-icons", "snowflake");
    snowflake.setAttribute("aria-hidden", "true");
    snowflake.textContent = "ac_unit";

    // Random position
    snowflake.style.left = Math.random() * 100 + "vw";

    // Random size
    const size = Math.random() * 14 + 6;
    snowflake.style.fontSize = size + "px";

    // Random falling speed
    const duration = Math.random() * 8 + 7;
    snowflake.style.animationDuration = duration + "s";

    // Random delay
    snowflake.style.animationDelay =
        Math.random() * -15 + "s";

    // Random transparency
    snowflake.style.opacity = Math.random() * 0.6 + 0.3;

    snowflake.style.setProperty(
        "--wind",
        Math.random() * 150 - 75 + "px"
    );

    snowContainer.appendChild(snowflake);

    // Remove after animation
    setTimeout(() => {
        snowflake.remove();
        createSnowflake();
    }, duration * 1000);
}

// Generate snowflakes
for (let i = 0; i < snowflakeCount; i++) {
    createSnowflake();
}