const video = document.getElementById("learningVideo");

const playPauseButton = document.getElementById("playPauseButton");
const backwardButton = document.getElementById("backwardButton");
const forwardButton = document.getElementById("forwardButton");

const checkpointArea = document.getElementById("checkpointArea");

const checkpoints = [
    { id: "q1", time: 15 },
    { id: "stage8", time: 35 },
    { id: "q2", time: 37 }
];

let playerMode = "normal";
let activeCheckpoint = null;

let subtitleData = [];

async function loadSubtitles() {
    try {
        const response = await fetch("Data/learning-subtitles.json");

        if (!response.ok) {
            throw new Error("Failed to load subtitles.");
        }

        const data = await response.json();
        subtitleData = data.part1;
    } catch (error) {
        console.error("Subtitle loading error:", error);
    }

}

loadSubtitles();

// Record checkpoints already passed during this playback
const passedCheckpoints = new Set();

function updatePlayerMode(mode) {

    playerMode = mode;

    const isCheckpoint = mode === "checkpoint";

    playPauseButton.hidden = isCheckpoint;
    forwardButton.hidden = isCheckpoint;

    backwardButton.hidden = false;
    checkpointArea.hidden = !isCheckpoint;
}

function showCheckpointContent(id) {

    document.querySelectorAll(".checkpoint-content").forEach(content => {
        content.hidden = true;
    });

    document.getElementById(`${id}Content`).hidden = false;
}

function enterCheckpoint(id) {

    if (playerMode === "checkpoint") return;

    const checkpoint = checkpoints.find(item => item.id === id);

    if (!checkpoint) return;

    video.pause();
    video.currentTime = checkpoint.time;

    activeCheckpoint = checkpoint;

    updatePlayerMode("checkpoint");
    showCheckpointContent(id);

    if (id === "q1") showQ1();
    if (id === "stage8") showStage8();
    if (id === "q2") showQ2();

    // Automatically scroll to the checkpoint
    scrollToCheckpoint();
}

function scrollToCheckpoint() {
    requestAnimationFrame(() => {
        checkpointArea.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });
}

video.addEventListener("timeupdate", () => {

    if (playerMode !== "normal") return;

    const nextCheckpoint = checkpoints.find(checkpoint => {
        return (
            !passedCheckpoints.has(checkpoint.id) &&
            video.currentTime >= checkpoint.time
        );
    });

    if (nextCheckpoint) {
        enterCheckpoint(nextCheckpoint.id);
    }

    updateSubtitle(video.currentTime);
});

function updateSubtitle(currentTime) {

    const subtitle = subtitleData.find(item => {
        return (
            currentTime >= item.start &&
            currentTime < item.end
        );
    });

    const mainText = document.getElementById("subtitleMain");
    const supplementaryText = document.getElementById("subtitleSupplementary");

    mainText.textContent = subtitle?.mainText || "";
    supplementaryText.textContent = subtitle?.supplementaryText || "";

}

playPauseButton.addEventListener("click", () => {

    if (playerMode !== "normal") return;

    if (video.paused) {
        video.play();
    } else {
        video.pause();
    }

});

video.addEventListener("play", () => {
    playPauseButton.textContent = "Pause";
});

video.addEventListener("pause", () => {
    playPauseButton.textContent = "Play";
});


// Backward 5 seconds
backwardButton.addEventListener("click", () => {

    if (playerMode === "checkpoint") {

        const previousTime = Math.max(
            0,
            activeCheckpoint.time - 5
        );

        // Hide current checkpoint temporarily
        activeCheckpoint = null;
        updatePlayerMode("normal");

        video.currentTime = previousTime;
        video.play();

        return;
    }

    const targetTime = Math.max(0, video.currentTime - 5);

    // Allow checkpoints to appear again when replaying
    checkpoints.forEach(checkpoint => {
        if (checkpoint.time > targetTime) {
            passedCheckpoints.delete(checkpoint.id);
        }
    });

    video.currentTime = targetTime;

});


// Forward 5 seconds
forwardButton.addEventListener("click", () => {

    if (playerMode !== "normal") return;

    const targetTime = Math.min(
        video.duration,
        video.currentTime + 5
    );

    const nextCheckpoint = checkpoints.find(checkpoint => {
        return (
            !passedCheckpoints.has(checkpoint.id) &&
            checkpoint.time > video.currentTime &&
            checkpoint.time <= targetTime
        );
    });

    if (nextCheckpoint) {
        enterCheckpoint(nextCheckpoint.id);
    } else {
        video.currentTime = targetTime;
    }

});

// Q1
function showQ1() {

    const saved = sessionStorage.getItem("learning_q1");
    const checkButton = document.getElementById("q1CheckButton");
    const nextButton = document.getElementById("q1NextButton");

    if (saved) {

        const result = JSON.parse(saved);

        document.querySelector(
            `input[name="q1"][value="${result.answer}"]`
        ).checked = true;

        document.querySelectorAll('input[name="q1"]').forEach(input => {
            input.disabled = true;
        });

        displayFeedback("q1Feedback", result);

        checkButton.hidden = true;
        nextButton.disabled = false;

    } else {

        checkButton.hidden = false;
        nextButton.disabled = true;

        document.querySelectorAll('input[name="q1"]').forEach(input => {
            input.disabled = false;
        });

    }

}

document.getElementById("q1CheckButton").addEventListener("click", () => {

    const selected = document.querySelector('input[name="q1"]:checked');

    if (!selected) return;

    const correct = selected.value === "A";

    const result = {
        answer: selected.value,
        correct: correct,
        feedback: correct
            ? "Correct! As x approaches 2, f(x) approaches 1."
            : "Incorrect. Look at the curve again. As x approaches 2, f(x) approaches 1."
    };

    sessionStorage.setItem("learning_q1", JSON.stringify(result));

    document.querySelectorAll('input[name="q1"]').forEach(input => {
        input.disabled = true;
    });

    displayFeedback("q1Feedback", result);

    document.getElementById("q1CheckButton").hidden = true;
    document.getElementById("q1NextButton").disabled = false;

});

//S8
function showStage8() {
    // Display Stage 8 content
    const stage8Content = document.getElementById("stage8Content");

    stage8Content.hidden = false;

    // Enable the Next button
    const nextButton = document.getElementById("stage8NextButton");
    nextButton.disabled = false;

}

//Q2 
function showQ2() {

    const saved = sessionStorage.getItem("learning_q2");

    const checkButton = document.getElementById("q2CheckButton");
    const nextButton = document.getElementById("q2NextButton");

    const inputA = document.getElementById("q2A");
    const inputL = document.getElementById("q2L");

    if (saved) {

        const result = JSON.parse(saved);

        inputA.value = result.a;
        inputL.value = result.L;

        inputA.disabled = true;
        inputL.disabled = true;

        displayFeedback("q2Feedback", result);

        checkButton.hidden = true;
        nextButton.disabled = false;

    } else {

        inputA.disabled = false;
        inputL.disabled = false;

        checkButton.hidden = false;
        nextButton.disabled = true;

    }

}

document.getElementById("q2CheckButton").addEventListener("click", () => {

    const a = document.getElementById("q2A").value.trim();
    const L = document.getElementById("q2L").value.trim();

    if (!a || !L) return;

    const correct = a === "2" && L === "1";

    const result = {
        a: a,
        L: L,
        correct: correct,
        feedback: correct
            ? "Correct! The limit notation is lim x → 2 f(x) = 1."
            : "Incorrect. Remember that x approaches 2 and f(x) approaches 1."
    };

    sessionStorage.setItem("learning_q2", JSON.stringify(result));

    document.getElementById("q2A").disabled = true;
    document.getElementById("q2L").disabled = true;

    displayFeedback("q2Feedback", result);

    document.getElementById("q2CheckButton").hidden = true;
    document.getElementById("q2NextButton").disabled = false;
});

function displayFeedback(elementId, result) {

    const feedback = document.getElementById(elementId);

    feedback.hidden = false;

    feedback.className = result.correct
        ? "answer-feedback correct"
        : "answer-feedback incorrect";

    feedback.textContent = result.feedback;

}

function continueVideo() {

    if (playerMode !== "checkpoint" || !activeCheckpoint) return;

    passedCheckpoints.add(activeCheckpoint.id);

    const nextTime = activeCheckpoint.time + 0.1;

    activeCheckpoint = null;

    updatePlayerMode("normal");

    video.currentTime = nextTime;
    video.play();

}


// Q1 Next
document.getElementById("q1NextButton").addEventListener("click", continueVideo);

// Stage 8 Next
document.getElementById("stage8NextButton").addEventListener("click", continueVideo);

// Q2 Next
document.getElementById("q2NextButton").addEventListener("click", continueVideo);

video.addEventListener("ended", () => {

    activeCheckpoint = {
        id: "stage10",
        time: video.duration
    };

    updatePlayerMode("checkpoint");
    showCheckpointContent("stage10");

    scrollToCheckpoint();
});

document.getElementById("part2Button").addEventListener("click", () => {

    document.dispatchEvent(new CustomEvent("part2requested"));

});