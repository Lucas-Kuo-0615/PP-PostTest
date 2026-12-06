const video = document.getElementById("learningVideo");

const playPauseButton = document.getElementById("playPauseButton");
const backwardButton = document.getElementById("backwardButton");
const forwardButton = document.getElementById("forwardButton");

const checkpointArea = document.getElementById("checkpointArea");

const checkpointSets = {
    part1: [
        { id: "q1", time: 15 },
        { id: "stage8", time: 35 },
        { id: "q2", time: 37 }
    ],
    part2: [
        { id: "p2Q1", time: 30 },
        { id: "p2Q2", time: 62 },
        { id: "p2Q3", time: 84 }
    ]
};

let currentPart = "part1";
let checkpoints = checkpointSets.part1;

let playerMode = "normal";
let activeCheckpoint = null;

let subtitleData = [];

async function loadSubtitles(part) {
    try {
        const response = await fetch("Data/learning-subtitles.json");

        if (!response.ok) {
            throw new Error("Failed to load subtitles.");
        }

        const data = await response.json();

        subtitleData = data[part] || [];

        updateSubtitle(video.currentTime);

    } catch (error) {
        console.error("Subtitle loading error:", error);
    }
}

loadSubtitles("part1");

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

    if (currentPart === "part1") {

        if (id === "q1") showQ1();
        if (id === "stage8") showStage8();
        if (id === "q2") showQ2();

    } else if (currentPart === "part2") {

        if (id === "p2Q1") showPart2Question(1);
        if (id === "p2Q2") showPart2Question(2);
        if (id === "p2Q3") showPart2Question(3);

    }
    // Automatically scroll to the checkpoint. 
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

// PART 2 QUESTIONS
const part2Questions = {
    1: {
        name: "p2q1",
        correctAnswer: "B",
        feedbackCorrect:
            "Correct! Player A chooses ε, and Player B chooses δ.",
        feedbackIncorrect:
            "Incorrect. Remember that Player A chooses ε, while Player B must find δ."
    },

    2: {
        name: "p2q2",
        correctAnswer: "B",
        feedbackCorrect:
            "Correct! ε represents the allowed tolerance between f(x) and L.",
        feedbackIncorrect:
            "Incorrect. ε describes how close f(x) must be to L."
    },

    3: {
        name: "p2q3",
        correctAnswer: "C",
        feedbackCorrect:
            "Correct! δ determines how close x must stay to a.",
        feedbackIncorrect:
            "Incorrect. δ describes the allowed distance between x and a."
    }
};


function showPart2Question(questionNumber) {

    const question = part2Questions[questionNumber];

    const saved = sessionStorage.getItem(
        `learning_p2q${questionNumber}`
    );

    const checkButton = document.getElementById(
        `p2q${questionNumber}CheckButton`
    );

    const nextButton = document.getElementById(
        `p2q${questionNumber}NextButton`
    );

    const feedback = document.getElementById(
        `p2q${questionNumber}Feedback`
    );

    const inputs = document.querySelectorAll(
        `input[name="${question.name}"]`
    );

    if (saved) {

        const result = JSON.parse(saved);

        const selectedInput = document.querySelector(
            `input[name="${question.name}"][value="${result.answer}"]`
        );

        if (selectedInput) {
            selectedInput.checked = true;
        }

        inputs.forEach(input => {
            input.disabled = true;
        });

        displayFeedback(
            `p2q${questionNumber}Feedback`,
            result
        );

        checkButton.hidden = true;
        nextButton.disabled = false;

    } else {

        inputs.forEach(input => {
            input.disabled = false;
            input.checked = false;
        });

        feedback.hidden = true;

        checkButton.hidden = false;
        nextButton.disabled = true;

    }
}


// Check answers for all Part 2 questions
[1, 2, 3].forEach(questionNumber => {

    const question = part2Questions[questionNumber];

    document.getElementById(
        `p2q${questionNumber}CheckButton`
    ).addEventListener("click", () => {

        const selected = document.querySelector(
            `input[name="${question.name}"]:checked`
        );

        if (!selected) return;

        const correct =
            selected.value === question.correctAnswer;

        const result = {
            answer: selected.value,
            correct: correct,
            feedback: correct
                ? question.feedbackCorrect
                : question.feedbackIncorrect
        };

        sessionStorage.setItem(
            `learning_p2q${questionNumber}`,
            JSON.stringify(result)
        );

        document.querySelectorAll(
            `input[name="${question.name}"]`
        ).forEach(input => {
            input.disabled = true;
        });

        displayFeedback(
            `p2q${questionNumber}Feedback`,
            result
        );

        document.getElementById(
            `p2q${questionNumber}CheckButton`
        ).hidden = true;

        document.getElementById(
            `p2q${questionNumber}NextButton`
        ).disabled = false;

    });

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

// Part 2 Next buttons
document.getElementById("p2q1NextButton").addEventListener("click", continueVideo);

document.getElementById("p2q2NextButton").addEventListener("click", continueVideo);

document.getElementById("p2q3NextButton").addEventListener("click", continueVideo);

video.addEventListener("ended", () => {

    activeCheckpoint = {
        id: currentPart === "part1" ? "stage10" : "p2End",
        time: video.duration
    };

    updatePlayerMode("checkpoint");

    showCheckpointContent(activeCheckpoint.id);

    scrollToCheckpoint();

});

document.getElementById("part2Button").addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("part2requested"));
});

// Switch to Part 2
document.addEventListener("part2requested", async () => {
    currentPart = "part2";

    checkpoints = checkpointSets.part2;
    passedCheckpoints.clear();
    activeCheckpoint = null;

    updatePlayerMode("normal");

    // Load Part 2 subtitles
    await loadSubtitles("part2");

    // Load Part 2 video
    const part2Video = "Videos/from-intuitive-to-rigorous.mp4";

    if (!part2Video) {
        console.error("Part 2 video source is missing.");
        return;
    }

    video.pause();

    video.src = part2Video;
    video.load();

    video.currentTime = 0;

    video.play().catch(error => {
        console.error("Part 2 video playback error:", error);
    });

    document.getElementById("section-title").textContent = "From Intuitive to Rigorous"
});