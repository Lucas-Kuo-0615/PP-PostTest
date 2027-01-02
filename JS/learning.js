/*
Part 3 testing
(async () => {
    currentPart = "part3";
    checkpoints = checkpointSets.part3;
    passedCheckpoints.clear();
    activeCheckpoint = null;

    updatePlayerMode("normal");
    checkpointArea.hidden = true;

    await loadSubtitles("part3");

    video.pause();
    video.src = "Videos/game-intro.mp4";
    video.load();

    document.getElementById("section-title").textContent = "The ε-δ Challenge";

    video.addEventListener("loadedmetadata", () => {
        video.currentTime = 0;
        video.play();
    }, { once: true });
})(); 

*/

const video = document.getElementById("learningVideo");

const playPauseButton = document.getElementById("playPauseButton");
const backwardButton = document.getElementById("backwardButton");
const forwardButton = document.getElementById("forwardButton");

const checkpointArea = document.getElementById("checkpointArea");

const sliderA = document.getElementById("sliderA");
const sliderB = document.getElementById("sliderB");
const sliderC = document.getElementById("sliderC");

const valueA = document.getElementById("valueA");
const valueB = document.getElementById("valueB");
const valueC = document.getElementById("valueC");

const quadraticFunction = document.getElementById("quadraticFunction");
const functionInstruction = document.getElementById("functionInstruction");

const learningVideoSection = document.getElementById("learningVideoSection");
const part3GraphSection = document.getElementById("part3GraphSection");
// Initial display state
learningVideoSection.hidden = false;
part3GraphSection.hidden = true;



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
    ],
    part3: [],
    part4: [
        { id: "p4Q1", time: 41 },
        { id: "p4Q2", time: 51 },
        { id: "p4Q3", time: 83 }
    ],
    part6: [
        { id: "p6Intro", time: 25 },
        { id: "p6Q1", time: 53 },
        { id: "p6End", time: Number.POSITIVE_INFINITY }
    ]
};

let currentPart = "part1";
let checkpoints = checkpointSets.part1;

let playerMode = "normal";
let activeCheckpoint = null;

let subtitleData = [];

let desmosCalculator = null;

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
    if (Number.isFinite(checkpoint.time)) {
        video.currentTime = checkpoint.time;
    }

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

    } else if (currentPart === "part4") {
        if (id === "p4Q2") showPart4Question(2);
        if (id === "p4Q3") showPart4Question(3);
    } else if (currentPart === "part6" && id === "p6Q1") {
        const saved = sessionStorage.getItem("learning_p6q1");
        const check = document.getElementById("p6Q1CheckButton");
        const next = document.getElementById("p6Q1NextButton");
        if (saved) {
            const result = JSON.parse(saved);
            document.querySelector(`input[name="p6q1"][value="${result.answer}"]`).checked = true;
            document.querySelectorAll('input[name="p6q1"]').forEach(input => input.disabled = true);
            displayFeedback("p6Q1Feedback", result);
            check.hidden = true;
            next.disabled = false;
        } else {
            check.hidden = false;
            next.disabled = true;
        }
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

// Part 4 multiple-choice checkpoints
const part4Questions = {
    2: {
        name: "p4q2",
        correctAnswer: "C",
        feedbackCorrect: "Correct! Start with |√x - 2| < 0.1 because ε measures the distance between f(x) = √x and L = 2.",
        feedbackIncorrect: "Not quite. ε measures the distance between the function value √x and the limit value 2."
    },
    3: {
        name: "p4q3",
        correctAnswer: "B",
        feedbackCorrect: "Correct! For every x between 3.61 and 4.41, |√x - 2| is less than ε = 0.1.",
        feedbackIncorrect: "Not quite. The interval extends from 3.61 to 4.41 around x = 4. Compare the distances to the two boundaries."
    }
};

function showPart4Question(questionNumber) {
    const question = part4Questions[questionNumber];
    const saved = sessionStorage.getItem(`learning_p4q${questionNumber}`);
    const inputs = document.querySelectorAll(`input[name="${question.name}"]`);
    const checkButton = document.getElementById(`p4Q${questionNumber}CheckButton`);
    const nextButton = document.getElementById(`p4Q${questionNumber}NextButton`);

    inputs.forEach(input => {
        input.disabled = false;
        input.checked = false;
    });

    document.getElementById(`p4Q${questionNumber}Feedback`).hidden = true;

    if (saved) {
        const result = JSON.parse(saved);
        const selected = document.querySelector(`input[name="${question.name}"][value="${result.answer}"]`);
        if (selected) selected.checked = true;
        inputs.forEach(input => input.disabled = true);
        displayFeedback(`p4Q${questionNumber}Feedback`, result);
        checkButton.hidden = true;
        nextButton.disabled = false;
    } else {
        checkButton.hidden = false;
        nextButton.disabled = true;
    }
}

[2, 3].forEach(questionNumber => {
    const question = part4Questions[questionNumber];
    document.getElementById(`p4Q${questionNumber}CheckButton`).addEventListener("click", () => {
        const selected = document.querySelector(`input[name="${question.name}"]:checked`);
        if (!selected) return;

        const correct = selected.value === question.correctAnswer;
        const result = {
            answer: selected.value,
            correct,
            feedback: correct ? question.feedbackCorrect : question.feedbackIncorrect
        };

        sessionStorage.setItem(`learning_p4q${questionNumber}`, JSON.stringify(result));
        document.querySelectorAll(`input[name="${question.name}"]`).forEach(input => input.disabled = true);
        displayFeedback(`p4Q${questionNumber}Feedback`, result);
        document.getElementById(`p4Q${questionNumber}CheckButton`).hidden = true;
        document.getElementById(`p4Q${questionNumber}NextButton`).disabled = false;
    });
});

document.getElementById("nextMissionButton").addEventListener("click", () => {
    currentPart = "part5";
    checkpoints = checkpointSets.part6;
    passedCheckpoints.clear();
    activeCheckpoint = null;
    video.pause();
    updatePlayerMode("normal");
    learningVideoSection.hidden = true;
    part3GraphSection.hidden = true;
    document.getElementById("guidedSolvingSection").hidden = false;
    document.getElementById("section-title").textContent = "Guided Solving";
    document.getElementById("guidedSolvingSection").scrollIntoView({ behavior: "smooth", block: "start" });
});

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

document.getElementById("p4Q1NextButton").addEventListener("click", continueVideo);
document.getElementById("p4Q2NextButton").addEventListener("click", continueVideo);
document.getElementById("p4Q3NextButton").addEventListener("click", continueVideo);

video.addEventListener("ended", () => {
    // Part 6 has its own final checkpoint handler below.
    if (!["part1", "part2", "part3", "part4"].includes(currentPart)) return;

    const checkpointId = {
        part1: "stage10",
        part2: "p2End",
        part3: "p3IntroEnd",
        part4: "p4End"
    }[currentPart];

    if (!checkpointId) return;

    activeCheckpoint = {
        id: checkpointId,
        time: video.duration
    };

    updatePlayerMode("checkpoint");
    showCheckpointContent(activeCheckpoint.id);
    scrollToCheckpoint();
});

document.getElementById("part2Button").addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("part2requested"));
});

document.getElementById("part3Button").addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("part3requested"));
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

document.addEventListener("part4requested", async () => {
    currentPart = "part4";
    checkpoints = checkpointSets.part4;
    passedCheckpoints.clear();
    activeCheckpoint = null;
    updatePlayerMode("normal");

    await loadSubtitles("part4");

    const part4Video = "Videos/exact-maximum-delta.mp4";
    video.pause();
    video.src = part4Video;
    video.load();

    document.getElementById("section-title").textContent = "The ε-δ Challenge";

    const startPart4Video = () => {
        video.currentTime = 0;
        video.play().catch(error => {
            console.error("Part 4 video playback error:", error);
        });
    };

    if (video.readyState >= 1) {
        startPart4Video();
    } else {
        video.addEventListener("loadedmetadata", startPart4Video, { once: true });
    }
});

document.addEventListener("part6requested", async () => {
    currentPart = "part6";
    checkpoints = checkpointSets.part6;
    passedCheckpoints.clear();
    activeCheckpoint = null;

    updatePlayerMode("normal");
    checkpointArea.hidden = true;
    learningVideoSection.hidden = false;
    part3GraphSection.hidden = true;

    const part6Video = "Videos/linear_limit.mp4";
    video.pause();
    video.currentTime = 0;
    subtitleData = [];
    updateSubtitle(0);
    video.src = part6Video;
    video.load();

    document.getElementById("section-title").textContent = "Proof the Limit of a Linear Function";

    const startPart6Video = async () => {
        video.currentTime = 0;
        await loadSubtitles("part6");
        updateSubtitle(0);
        video.play().catch(error => {
            console.error("Part 6 video playback error:", error);
        });
    };

    if (video.readyState >= 1) {
        startPart6Video();
    } else {
        video.addEventListener("loadedmetadata", startPart6Video, { once: true });
    }
});

// Part 6 checkpoint controls
document.getElementById("p6IntroNextButton").addEventListener("click", resumePart6Video);
document.getElementById("p6Q1CheckButton").addEventListener("click", () => {
    const selected = document.querySelector('input[name="p6q1"]:checked');
    if (!selected) return;
    const correct = selected.value === "A";
    const result = {
        answer: selected.value,
        correct,
        feedback: correct
            ? "Correct! This absolute difference measures the vertical error between the function value and the proposed limit."
            : "Not quite. The expression measures the difference between the function value and the proposed limit."
    };
    displayFeedback("p6Q1Feedback", result);
    document.querySelectorAll('input[name="p6q1"]').forEach(input => input.disabled = true);
    document.getElementById("p6Q1CheckButton").hidden = true;
    document.getElementById("p6Q1NextButton").disabled = false;
    sessionStorage.setItem("learning_p6q1", JSON.stringify(result));
});
document.getElementById("p6Q1NextButton").addEventListener("click", resumePart6Video);
document.getElementById("p6EndNextButton").addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("guidedprovingrequested"));
});

document.addEventListener("guidedprovingrequested", () => {
    currentPart = "part7";
    checkpoints = [];
    passedCheckpoints.clear();
    activeCheckpoint = null;

    video.pause();
    updatePlayerMode("normal");
    checkpointArea.hidden = true;
    learningVideoSection.hidden = true;
    part3GraphSection.hidden = true;
    document.getElementById("guidedSolvingSection").hidden = true;
    document.getElementById("guidedProvingSection").hidden = false;
    document.getElementById("guidedProofNote").classList.add("is-active");

    document.getElementById("section-title").textContent = "Guided Proving Limit";
    document.getElementById("guidedProvingSection").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    if (window.MathJax?.typesetPromise) {
        window.MathJax.typesetPromise([
            document.getElementById("guidedProvingSection")
        ]);
    }
});

function resumePart6Video() {
    if (currentPart !== "part6") return;
    if (activeCheckpoint) passedCheckpoints.add(activeCheckpoint.id);
    activeCheckpoint = null;
    updatePlayerMode("normal");
    checkpointArea.hidden = true;
    video.play().catch(error => console.error("Part 6 video playback error:", error));
}

video.addEventListener("ended", () => {
    if (currentPart !== "part6" || playerMode !== "normal") return;
    enterCheckpoint("p6End");
});

// Part 7: Guided Proving Limit — student-led, one prompt at a time
(() => {
    const section = document.getElementById("guidedProvingSection");
    const chat = document.getElementById("guidedProvingChat");
    const stepCount = document.getElementById("guidedProvingStepCount");
    const progressFill = document.getElementById("guidedProvingProgressFill");
    const nextButton = document.getElementById("guidedProvingNextButton");
    if (!section || !chat || !stepCount || !progressFill || !nextButton) return;

    let roundNumber = 0;
    let sequence = [];
    let sequenceIndex = 0;
    let currentQuestion = null;
    let stepOneComplete = false;
    let stepTwoStarted = false;

    function scrollToLatest() {
        requestAnimationFrame(() => {
            chat.scrollTop = chat.scrollHeight;
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
        });
    }

    function addDialogue(role, message, math) {
        const row = document.createElement("div");
        row.className = "guided-chat-row " + role;
        const avatar = document.createElement("div");
        avatar.className = "guided-chat-avatar";
        avatar.textContent = role === "teacher" ? "T" : "S";
        avatar.setAttribute("aria-hidden", "true");
        const bubble = document.createElement("div");
        bubble.className = "guided-chat-bubble";
        const name = document.createElement("span");
        name.className = "guided-chat-name";
        name.textContent = role === "teacher" ? "Teacher" : "Student";
        const text = document.createElement("p");
        text.className = "guided-chat-text";
        text.textContent = message;
        bubble.append(name, text);
        if (math) {
            const equation = document.createElement("div");
            equation.className = "guided-chat-math";
            equation.textContent = "\\(" + math + "\\)";
            bubble.appendChild(equation);
        }
        row.append(avatar, bubble);
        chat.appendChild(row);
        if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([bubble]);
        scrollToLatest();
        return row;
    }

    function showSequenceStep() {
        if (sequenceIndex >= sequence.length) {
            sequence = [];
            sequenceIndex = 0;
            nextButton.hidden = true;
            return;
        }
        const action = sequence[sequenceIndex++];
        action();
        // A question must be answered correctly before Next can appear,
        // even when more dialogue/questions remain in the sequence.
        if (currentQuestion) {
            nextButton.hidden = true;
        } else if (sequenceIndex < sequence.length) {
            nextButton.hidden = false;
            nextButton.textContent = "Next";
        }
        // When the final action intentionally exposes Next (for example,
        // after completing Step 1), preserve that state. Actions that need
        // to keep Next hidden already hide it themselves.
    }

    function queueDialogue(role, message, math) {
        sequence.push(() => addDialogue(role, message, math));
    }

    function queueChoice(promptText, options, correctValue, explanation) {
        sequence.push(() => addChoiceQuestion(promptText, options, correctValue, explanation));
    }

    function beginSequence() {
        sequenceIndex = 0;
        showSequenceStep();
    }

    function addChoiceQuestion(promptText, options, correctValue, explanation) {
        const card = document.createElement("div");
        card.className = "guided-chat-question";
        const heading = document.createElement("h2");
        heading.textContent = "Think it through";
        const prompt = document.createElement("p");
        prompt.textContent = promptText;
        card.append(heading, prompt);

        const groupName = "part7Guide" + roundNumber + "_" + chat.children.length;
        options.forEach(option => {
            const label = document.createElement("label");
            label.className = "guided-option";
            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = groupName;
            radio.value = option.value;
            label.append(radio, document.createTextNode(" " + option.label));
            card.appendChild(label);
        });

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check Answer";
        check.addEventListener("click", () => {
            const selected = card.querySelector('input[name="' + groupName + '"]:checked');
            if (!selected) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Choose an answer first.";
                return;
            }
            feedback.hidden = false;
            if (selected.value === correctValue) {
                card.querySelectorAll("input").forEach(input => input.disabled = true);
                check.hidden = true;
                feedback.className = "guided-feedback correct";
                feedback.textContent = explanation;
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                currentQuestion = null;
            } else {
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Not quite. Change your selection and check again.";
            }
            scrollToLatest();
        });
        card.append(feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
    }

    function addRetryPrompt() {
        // Show the teacher's instruction and the new form together;
        // no extra Next click is needed between them.
        sequence = [
            () => {
                addDialogue("teacher", "Of course. The previous choices are locked. Build a new first line using the four menus below.");
                addWritingTask();
            }
        ];
        sequenceIndex = 0;
        beginSequence();
    }

    function runGuidedFeedback(errors, selectedValues) {
        sequence = [() => addDialogue("student", "I’m not completely sure about my choices.")];
        sequenceIndex = 0;

        let problemCount = 0;
        const startProblem = () => {
            if (problemCount > 0) queueDialogue("teacher", "Let’s see the next problem.");
            problemCount += 1;
        };

        if (errors.includes("command")) {
            startProblem();
            queueDialogue("teacher", "Let’s think about the first word. Are we calculating a value, or stating the condition we start with?");
            queueChoice(
                "At the beginning of an ε–δ proof, what does the command term do?",
                [
                    { value: "choose", label: "Choose a particular value." },
                    { value: "given", label: "State what has been given." },
                    { value: "check", label: "Check the final result." }
                ],
                "given", "Right. “Given” introduces the arbitrary positive tolerance that the proof must handle."
            );
        }

        if (errors.includes("variable")) {
            startProblem();
            queueDialogue("teacher", "Think back to the ε–δ game. Which player sets the error tolerance?");
            queueChoice(
                "In the ε–δ game, which player chooses the error tolerance?",
                [
                    { value: "A", label: "Player A" },
                    { value: "B", label: "Player B" }
                ],
                "A", "Correct. Player A chooses the error tolerance."
            );
            queueChoice(
                "Which quantity does Player A choose as the error tolerance?",
                [
                    { value: "epsilon", label: "Epsilon" },
                    { value: "delta", label: "Delta" },
                    { value: "a", label: "a" },
                    { value: "L", label: "L" }
                ],
                "epsilon", "Exactly. Player A chooses epsilon as the error tolerance."
            );
        }

        if (errors.includes("sign") && ["<", "≤", "≥"].includes(selectedValues.sign)) {
            startProblem();
            queueDialogue("teacher", "Let’s think about what an error tolerance can represent.");
            queueChoice(
                "Should epsilon be positive or negative?",
                [
                    { value: "positive", label: "Positive" },
                    { value: "negative", label: "Negative" }
                ],
                "positive", "Good. An error tolerance is positive."
            );
            queueChoice(
                "Can epsilon = 0?",
                [
                    { value: "yes", label: "Yes" },
                    { value: "no", label: "No" }
                ],
                "no", "Correct. Epsilon must be strictly greater than zero."
            );
        }

        if (errors.includes("number") && selectedValues.sign === ">") {
            startProblem();
            queueDialogue("teacher", "The inequality direction is correct. Now think about what the number tells us about epsilon.");
            queueChoice(
                "What should be true about epsilon at the start of the proof?",
                [
                    { value: "positive", label: "Epsilon should be positive." },
                    { value: "negative", label: "Epsilon should be negative." },
                    { value: "zero", label: "Epsilon should equal zero." }
                ],
                "positive", "Exactly. The opening condition needs epsilon to be positive."
            );
        }

        sequence.push(() => {
            addDialogue("teacher", "Good thinking. Now use what you have worked out and try constructing the line again.");
            const retry = document.createElement("button");
            retry.type = "button";
            retry.className = "guided-retry-button";
            retry.textContent = "Let me try again";
            retry.addEventListener("click", () => {
                retry.disabled = true;
                addRetryPrompt();
            });
            chat.appendChild(retry);
            scrollToLatest();
            nextButton.hidden = true;
        });

        beginSequence();
    }

    function addWritingTask() {
        roundNumber += 1;
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question";
        const heading = document.createElement("h2");
        heading.textContent = "Your turn — build the first line (Attempt " + roundNumber + ")";
        const prompt = document.createElement("p");
        prompt.textContent = "Choose a command term, a symbol, an inequality sign, and enter the number.";

        const fields = [
            { key: "command", label: "Command term", options: [
                ["Choose", "Choose"], ["Check", "Check"], ["Given", "Given"], ["Suppose", "Suppose"]
            ]},
            { key: "variable", label: "Symbol", options: [
                ["epsilon", "ε"], ["delta", "δ"]
            ]},
            { key: "sign", label: "Inequality sign", options: [
                [">", ">"], ["≤", "≤"], ["<", "<"], ["≥", "≥"]
            ]}
        ];

        const selects = {};
        fields.forEach(field => {
            const wrapper = document.createElement("label");
            wrapper.className = "guided-part7-field";
            const label = document.createElement("span");
            label.textContent = field.label;
            const select = document.createElement("select");
            select.setAttribute("aria-label", field.label);
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "Select…";
            placeholder.disabled = true;
            placeholder.selected = true;
            select.appendChild(placeholder);
            field.options.forEach(([value, text]) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = text;
                select.appendChild(option);
            });
            selects[field.key] = select;
            wrapper.append(label, select);
            card.appendChild(wrapper);
        });

        const numberWrapper = document.createElement("label");
        numberWrapper.className = "guided-part7-field";
        const numberLabel = document.createElement("span");
        numberLabel.textContent = "Number";
        const numberInput = document.createElement("input");
        numberInput.type = "text";
        numberInput.inputMode = "decimal";
        numberInput.placeholder = "Enter a number";
        numberInput.setAttribute("aria-label", "Number");
        numberWrapper.append(numberLabel, numberInput);
        card.appendChild(numberWrapper);

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        feedback.setAttribute("aria-live", "polite");
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check Answer";
        check.addEventListener("click", () => {
            const values = {
                command: selects.command.value,
                variable: selects.variable.value,
                sign: selects.sign.value,
                number: numberInput.value.trim()
            };
            if (!values.command || !values.variable || !values.sign || !values.number) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Please complete all four parts before checking.";
                return;
            }

            // The fourth field must contain a valid number before an attempt
            // can be submitted or locked.
            const numericValue = Number(values.number);
            if (!Number.isFinite(numericValue)) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Please enter a valid number in the fourth field.";
                numberInput.focus();
                return;
            }

            Object.values(selects).forEach(select => select.disabled = true);
            numberInput.disabled = true;
            check.disabled = true;
            check.hidden = true;

            const errors = [];
            if (values.command !== "Given") errors.push("command");
            if (values.variable !== "epsilon") errors.push("variable");
            if (values.sign !== ">") errors.push("sign");
            if (values.number !== "0") errors.push("number");

            if (errors.length === 0) {
                feedback.hidden = false;
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Excellent. You have constructed the correct opening statement.";
                sequence = [
                    () => {
                        const row = addDialogue("student", "Given ε > 0.");
                        addProofNoteEntry(1, row.querySelector(".guided-chat-bubble"));
                    },
                    () => {
                        addDialogue("teacher", "Exactly. We have stated the starting condition for the proof.");
                        stepOneComplete = true;
                        progressFill.style.width = "50%";
                        nextButton.hidden = false;
                        nextButton.textContent = "Next";
                        nextButton.focus();
                    }
                ];
                sequenceIndex = 0;
                beginSequence();
                return;
            }

            feedback.hidden = false;
            feedback.className = "guided-feedback incorrect";
            feedback.textContent = "Some parts need another look. Your selections are now locked.";
            runGuidedFeedback(errors, values);
        });

        card.append(heading, prompt, feedback, check);
        chat.appendChild(card);
        nextButton.hidden = true;
        scrollToLatest();
    }

    function startStepOne() {
        sequence = [
            () => addDialogue("student", "I’m ready to begin. What should I write first?"),
            () => addDialogue("teacher", "We want to prove that the limit of the function is 5 as x approaches 3."),
            () => addDialogue("teacher", "This is an ε–δ proof. Let’s build its opening line together.", "\\lim_{x\\to 3}(2x-1)=5"),
            () => addWritingTask()
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    function startStepTwo() {
        stepTwoStarted = true;
        stepCount.textContent = "Step 2 · Choose δ";
        progressFill.style.width = "50%";
        sequence = [
            () => addDialogue(
                "teacher",
                "After Player A gives us ε, what should we do next?"
            ),
            () => addChoiceQuestion(
                "After Player A gives us ε, what should we do next?",
                [
                    { value: "delta", label: "Choose δ" },
                    { value: "epsilon", label: "Choose another ε" },
                    { value: "limit", label: "Choose the limit L" }
                ],
                "delta",
                "Correct. We need to choose δ in response to the given ε."
            ),
            () => addChoiceQuestion(
                "δ should be expressed in terms of which quantity?",
                [
                    { value: "epsilon", label: "ε" },
                    { value: "a", label: "a" },
                    { value: "L", label: "L" }
                ],
                "epsilon",
                "Exactly. We choose δ as a function of ε."
            ),
            () => {
                const row = addDialogue(
                    "teacher",
                    "Step 2: Choose δ = ______ (in terms of ε)."
                );
                addProofNoteEntry(2, row.querySelector(".guided-chat-bubble"), "Step 2: Choose δ = ______ (in terms of ε).");
            }
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    function addInequalityBuilder() {
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-inequality-builder";

        const heading = document.createElement("h2");
        heading.textContent = "Your turn — complete the condition on x";
        const prompt = document.createElement("p");
        prompt.textContent = "Choose the correct expression for each blank.";
        card.append(heading, prompt);

        const equation = document.createElement("div");
        equation.className = "guided-fill-equation";
        equation.setAttribute("aria-label", "Complete the inequality: blank is less than the absolute value of x minus a, which is less than blank.");

        const left = document.createElement("select");
        left.setAttribute("aria-label", "Left-hand value");
        const right = document.createElement("select");
        right.setAttribute("aria-label", "Right-hand value");

        [left, right].forEach(select => {
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "?";
            placeholder.disabled = true;
            placeholder.selected = true;
            select.appendChild(placeholder);
            [
                ["0", "0"],
                ["delta", "δ"],
                ["epsilon", "ε"]
            ].forEach(([value, label]) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = label;
                select.appendChild(option);
            });
        });

        const middle = document.createElement("span");
        middle.textContent = "< |x−a| <";
        equation.append(left, middle, right);
        card.appendChild(equation);

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        feedback.setAttribute("aria-live", "polite");

        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check Answer";
        check.addEventListener("click", () => {
            if (!left.value || !right.value) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Choose a value for both blanks before checking.";
                return;
            }

            if (left.value === "0" && right.value === "delta") {
                left.disabled = true;
                right.disabled = true;
                check.hidden = true;
                feedback.hidden = false;
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Excellent! The condition is 0 < |x−a| < δ. This means x is within δ of a, but x is not equal to a.";
                const conditionRow = addDialogue("student", "0 < |x−a| < δ.");
                addProofNoteEntry(3, conditionRow.querySelector(".guided-chat-bubble"));
                addDialogue("teacher", "Exactly! We have established the condition on x.");
                stepCount.textContent = "Step 3 · Condition on x";
                progressFill.style.width = "100%";
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                nextButton.focus();
                scrollToLatest();
            } else {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Not quite. Think about the distance from x to a, and remember that x must not equal a.";
            }
            scrollToLatest();
        });

        card.append(feedback, check);
        chat.appendChild(card);
        nextButton.hidden = true;
        scrollToLatest();
    }

    function startStepThree() {
        stepCount.textContent = "Step 3 · Condition on x";
        progressFill.style.width = "70%";
        sequence = [
            () => addDialogue(
                "teacher",
                "We have already been given ε > 0. Now, what do we need to control in order to prove the limit?"
            ),
            () => addChoiceQuestion(
                "In an ε–δ proof, what does δ control?",
                [
                    { value: "function", label: "The distance between f(x) and L." },
                    { value: "x", label: "The distance between x and a." },
                    { value: "limit", label: "The value of L." }
                ],
                "x",
                "Exactly! δ controls how close x must be to a."
            ),
            () => addDialogue(
                "teacher",
                "Since δ controls the distance between x and a, how can we express this distance mathematically?"
            ),
            () => addChoiceQuestion(
                "Which expression represents the distance between x and a?",
                [
                    { value: "difference", label: "x − a" },
                    { value: "absolute", label: "|x − a|" },
                    { value: "sum", label: "x + a" }
                ],
                "absolute",
                "Correct! Absolute value represents the distance between x and a, whether x is greater or smaller than a."
            ),
            () => addDialogue(
                "teacher",
                "We want x to stay within a distance δ from a. How should we express this condition?"
            ),
            () => addChoiceQuestion(
                "Which inequality says that the distance from x to a is less than δ?",
                [
                    { value: "greater", label: "|x − a| > δ" },
                    { value: "equal", label: "|x − a| = δ" },
                    { value: "less", label: "|x − a| < δ" }
                ],
                "less",
                "Exactly! This means x is less than δ units away from a."
            ),
            () => addDialogue(
                "teacher",
                "There is one more condition in the formal definition. Why do we also require 0 < |x−a|?"
            ),
            () => addChoiceQuestion(
                "What does 0 < |x−a| tell us?",
                [
                    { value: "equal", label: "x must equal a." },
                    { value: "not-equal", label: "x must not equal a." },
                    { value: "greater", label: "x must be greater than a." }
                ],
                "not-equal",
                "Exactly! We consider x-values approaching a, but exclude x = a itself."
            ),
            () => addDialogue(
                "teacher",
                "Now, put the two conditions together. Can you complete the inequality?"
            ),
            () => addInequalityBuilder()
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    function startStepFourStageOne() {
        stepCount.textContent = "Step 4 · Find δ";
        progressFill.style.width = "75%";
        sequence = [
            () => addDialogue(
                "teacher",
                "We have established that 0 < |x−3| < δ. But remember, our goal is to prove that |(2x−1)−5| < ε."
            ),
            () => addDialogue(
                "teacher",
                "How can we connect these two inequalities? Let’s start by simplifying the expression inside the absolute value."
            )
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    let linearExpressionAttempt = 0;

    function addLinearExpressionTask() {
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question guided-linear-expression-task";
        linearExpressionAttempt += 1;
        const heading = document.createElement("h2");
        heading.textContent = "Your turn — simplify the expression";
        const attemptLabel = document.createElement("span");
        attemptLabel.className = "guided-attempt-label";
        attemptLabel.textContent = `Attempt ${linearExpressionAttempt}`;
        const headingRow = document.createElement("div");
        headingRow.className = "guided-question-heading";
        headingRow.append(heading, attemptLabel);
        const prompt = document.createElement("p");
        prompt.textContent = "Simplify (2x − 1) − 5 and enter your answer in the form ax+b or ax−b, where a is an integer and b is a nonnegative integer.";
        const expression = document.createElement("div");
        expression.className = "guided-fill-equation";
        expression.textContent = "|(2x − 1) − 5| = |";
        const input = document.createElement("input");
        input.type = "text";
        input.autocomplete = "off";
        input.spellcheck = false;
        input.placeholder = "e.g. 2x+3";
        input.setAttribute("aria-label", "Simplified linear expression");
        expression.append(input, document.createTextNode("|"));

        const formatHint = document.createElement("p");
        formatHint.className = "guided-key-hint";
        formatHint.textContent = "Use a form such as 2x+3 or 3x-4. Spaces are ignored.";
        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        feedback.setAttribute("aria-live", "polite");

        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check my Answer";

        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "guided-retry-button";
        retry.textContent = "Let me try again";
        retry.hidden = true;
        retry.addEventListener("click", () => {
            retry.hidden = true;
            addDialogue("teacher", "Of course. The previous attempt will stay here. Try the expression again in a new question.");
            addLinearExpressionTask();
        });

        check.addEventListener("click", () => {
            const answer = input.value.replace(/\s+/g, "").replace(/−/g, "-");
            // Require a linear expression ax+b or ax-b with integer coefficients.
            const match = answer.match(/^([+-]?\d*)x([+-])(\d+)$/i);
            if (!match) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Please use the form ax+b or ax−b, where a is an integer and b is a nonnegative integer. For example: 2x+3.";
                input.focus();
                return;
            }

            let coefficientText = match[1];
            if (coefficientText === "" || coefficientText === "+") coefficientText = "1";
            if (coefficientText === "-") coefficientText = "-1";
            const coefficient = Number(coefficientText);
            const constant = Number(match[3]) * (match[2] === "-" ? -1 : 1);

            input.disabled = true;
            check.disabled = true;
            check.hidden = true;

            const coefficientCorrect = coefficient === 2;
            const constantCorrect = constant === -6;

            feedback.hidden = false;
            if (coefficientCorrect && constantCorrect) {
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Correct! (2x − 1) − 5 simplifies to 2x − 6.";
                addDialogue("student", "2x − 6.");
                addDialogue("teacher", "Exactly! We have simplified the expression. Now we can rewrite it by factoring out the common factor.");
                stepCount.textContent = "Step 4 · Stage 2 complete";
                progressFill.style.width = "80%";
                currentQuestion = null;
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                nextButton.focus();
            } else {
                feedback.className = "guided-feedback incorrect";
                if (!coefficientCorrect && !constantCorrect) {
                    feedback.textContent = "Both the coefficient of x and the constant term need another look.";
                    addDialogue("teacher", "Let’s check both parts. First, look at the coefficient of x. Then check the constant terms.");
                } else if (!coefficientCorrect) {
                    feedback.textContent = "The coefficient of x is not correct. Check the coefficient when you remove the parentheses.";
                    addDialogue("teacher", "The coefficient of x needs another look. What happens to 2x when we simplify (2x − 1) − 5?");
                } else {
                    feedback.textContent = "The coefficient of x is correct, but the constant term is not. Check how −1 and −5 combine.";
                    addDialogue("teacher", "The coefficient of x is correct. Now focus on the constants: what is −1 − 5?");
                }
                retry.hidden = false;
                chat.appendChild(retry);
                scrollToLatest();
            }
            scrollToLatest();
        });

        card.append(headingRow, prompt, expression, formatHint, feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
        input.focus();
    }

    let commonFactorAttempt = 0;
    let factoredFormAttempt = 0;

    function addCommonFactorQuestion() {
        commonFactorAttempt += 1;
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question guided-linear-expression-task";

        const heading = document.createElement("h2");
        heading.textContent = "Your turn — identify the common factor";
        const attemptLabel = document.createElement("span");
        attemptLabel.className = "guided-attempt-label";
        attemptLabel.textContent = `Attempt ${commonFactorAttempt}`;
        const headingRow = document.createElement("div");
        headingRow.className = "guided-question-heading";
        headingRow.append(heading, attemptLabel);

        const prompt = document.createElement("p");
        prompt.textContent = "What is the common factor of 2x − 6?";
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "numeric";
        input.autocomplete = "off";
        input.placeholder = "Enter the common factor";
        input.setAttribute("aria-label", "Common factor");
        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check my Answer";

        check.addEventListener("click", () => {
            const answer = input.value.trim();
            if (!/^[+-]?\d+$/.test(answer)) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Please enter an integer.";
                input.focus();
                return;
            }

            feedback.hidden = false;
            if (Number(answer) === 2) {
                input.disabled = true;
                check.disabled = true;
                check.hidden = true;
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Correct!";
                addDialogue("student", "2.");
                addDialogue("teacher", "Exactly. The common factor is 2.");
                currentQuestion = null;
                stepCount.textContent = "Step 4 · Stage 3 · Common factor";
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                nextButton.focus();
            } else {
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Incorrect.";
                commonFactorAttempt += 1;
                attemptLabel.textContent = `Attempt ${commonFactorAttempt}`;
                input.focus();
                input.select();
                scrollToLatest();
            }
        });

        card.append(headingRow, prompt, input, feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
        input.focus();
    }

    function addFactoredFormQuestion() {
        factoredFormAttempt += 1;
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question guided-linear-expression-task";

        const heading = document.createElement("h2");
        heading.textContent = "Your turn — rewrite the expression";
        const attemptLabel = document.createElement("span");
        attemptLabel.className = "guided-attempt-label";
        attemptLabel.textContent = `Attempt ${factoredFormAttempt}`;
        const headingRow = document.createElement("div");
        headingRow.className = "guided-question-heading";
        headingRow.append(heading, attemptLabel);

        const prompt = document.createElement("p");
        prompt.textContent = "Rewrite the expression by factoring out the common factor.";
        const equation = document.createElement("div");
        equation.className = "guided-fill-equation";
        const leftText = document.createElement("span");
        leftText.textContent = "|2x − 6| =";
        const outside = document.createElement("input");
        outside.type = "text";
        outside.inputMode = "numeric";
        outside.placeholder = "number";
        outside.setAttribute("aria-label", "Factor outside the absolute value");
        outside.style.width = "90px";
        const absOpen = document.createElement("span");
        absOpen.textContent = "|";
        const inside = document.createElement("input");
        inside.type = "text";
        inside.placeholder = "x − a";
        inside.setAttribute("aria-label", "Expression inside the absolute value");
        inside.style.width = "130px";
        const absClose = document.createElement("span");
        absClose.textContent = "|";
        equation.append(leftText, outside, absOpen, inside, absClose);

        const hint = document.createElement("p");
        hint.className = "guided-key-hint";
        hint.textContent = "Enter a number outside the absolute value and an expression in the form x+a or x−a inside.";
        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check my Answer";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "guided-retry-button";
        retry.textContent = "Let me try again";
        retry.hidden = true;
        retry.addEventListener("click", () => {
            retry.hidden = true;
            addDialogue("teacher", "Try rewriting the expression again in a new question.");
            addFactoredFormQuestion();
        });

        check.addEventListener("click", () => {
            const factorText = outside.value.replace(/\s+/g, "");
            const insideText = inside.value.replace(/\s+/g, "").replace(/−/g, "-");
            const insideMatch = insideText.match(/^x([+-])(\d+)$/i);
            if (!/^\d+$/.test(factorText) || !insideMatch) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Check the format: enter a number outside and x+a or x−a inside the absolute value.";
                return;
            }

            const factor = Number(factorText);
            const constant = Number(insideMatch[2]) * (insideMatch[1] === "-" ? -1 : 1);
            outside.disabled = true;
            inside.disabled = true;
            check.disabled = true;
            check.hidden = true;
            feedback.hidden = false;

            const factorCorrect = factor === 2;
            const insideCorrect = constant === -3;
            if (factorCorrect && insideCorrect) {
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Correct! |2x − 6| = 2|x − 3|.";
                addDialogue("student", "2|x − 3|.");
                addDialogue("teacher", "Exactly. We have rewritten the expression by factoring out the common factor.");
                stepCount.textContent = "Step 4 · Stage 3 complete";
                progressFill.style.width = "90%";
                currentQuestion = null;
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                nextButton.focus();
            } else {
                feedback.className = "guided-feedback incorrect";
                if (!factorCorrect && !insideCorrect) {
                    feedback.textContent = "Both the factor outside and the expression inside need another look.";
                    addDialogue("teacher", "Start with the common factor. What number divides both 2x and −6? Then divide each term by that number to find what remains inside the absolute value.");
                } else if (!factorCorrect) {
                    feedback.textContent = "The expression inside the absolute value is correct, but the factor outside is not.";
                    addDialogue("teacher", "Look at the coefficients of both terms, 2x and −6. What is the greatest number that divides both 2 and 6?");
                } else {
                    feedback.textContent = "The factor outside the absolute value is correct, but the expression inside is not.";
                    addDialogue("teacher", "The common factor is correct. Now divide each term by it: what is 2x divided by 2, and what is −6 divided by 2?");
                }
                retry.hidden = false;
                chat.appendChild(retry);
                scrollToLatest();
            }
        });

        card.append(headingRow, prompt, equation, hint, feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
        outside.focus();
    }

    let inequalityBoundAttempt = 0;

    function addInequalityBoundQuestion() {
        inequalityBoundAttempt += 1;
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question guided-linear-expression-task";

        const heading = document.createElement("h2");
        heading.textContent = "Your turn — connect the inequalities";
        const attemptLabel = document.createElement("span");
        attemptLabel.className = "guided-attempt-label";
        attemptLabel.textContent = `Attempt ${inequalityBoundAttempt}`;
        const headingRow = document.createElement("div");
        headingRow.className = "guided-question-heading";
        headingRow.append(heading, attemptLabel);

        const prompt = document.createElement("p");
        prompt.textContent = "We know that |x − 3| < δ. Complete the inequality below.";
        const equation = document.createElement("div");
        equation.className = "guided-fill-equation";

        const expression = document.createElement("span");
        expression.textContent = "2|x − 3|";
        const sign = document.createElement("select");
        sign.setAttribute("aria-label", "Inequality sign");
        ["<", "≤", ">", "≥"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            sign.appendChild(option);
        });
        const multiplier = document.createElement("input");
        multiplier.type = "text";
        multiplier.inputMode = "decimal";
        multiplier.autocomplete = "off";
        multiplier.placeholder = "number";
        multiplier.setAttribute("aria-label", "Number multiplying delta");
        multiplier.style.width = "100px";
        const delta = document.createElement("span");
        delta.textContent = "δ";
        equation.append(expression, sign, multiplier, delta);

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        feedback.setAttribute("aria-live", "polite");

        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check my Answer";
        check.addEventListener("click", () => {
            const rawNumber = multiplier.value.trim();
            const number = Number(rawNumber);
            if (!rawNumber || !Number.isFinite(number)) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Enter a number multiplying δ.";
                multiplier.focus();
                return;
            }

            const signCorrect = sign.value === "<";
            const numberCorrect = number === 2;
            feedback.hidden = false;

            if (signCorrect && numberCorrect) {
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Correct! Since |x − 3| < δ, multiplying both sides by 2 gives 2|x − 3| < 2δ.";
                sign.disabled = true;
                multiplier.disabled = true;
                check.disabled = true;
                check.hidden = true;
                addDialogue("student", "2|x − 3| < 2δ.");
                addDialogue("teacher", "Exactly! We have connected the expression to the condition on x. Next, we can choose δ so that 2δ is no greater than ε.");
                stepCount.textContent = "Step 4 · Stage 4 complete";
                progressFill.style.width = "95%";
                currentQuestion = null;
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                nextButton.focus();
            } else {
                feedback.className = "guided-feedback incorrect";
                if (!signCorrect && !numberCorrect) {
                    feedback.textContent = "Check both the inequality sign and the number multiplying δ.";
                } else if (!signCorrect) {
                    feedback.textContent = "The number is correct. Since multiplying by 2 keeps the inequality direction, check the sign.";
                } else {
                    feedback.textContent = "The inequality sign is correct. Multiply the δ bound by the same factor as |x − 3|.";
                }
                inequalityBoundAttempt += 1;
                attemptLabel.textContent = `Attempt ${inequalityBoundAttempt}`;
                scrollToLatest();
                if (!signCorrect) sign.focus();
                else multiplier.focus();
            }
            scrollToLatest();
        });

        card.append(headingRow, prompt, equation, feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
        sign.focus();
    }

    function startStepFourStageFour() {
        stepCount.textContent = "Step 4 · Stage 4";
        progressFill.style.width = "95%";
        sequence = [
            () => addDialogue(
                "teacher",
                "We have rewritten the expression as 2|x − 3|. Since |x − 3| < δ, what upper bound can we write for 2|x − 3|?"
            ),
            () => addInequalityBoundQuestion()
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    let deltaChoiceAttempt = 0;

    function addDeltaChoiceQuestion() {
        deltaChoiceAttempt += 1;
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question guided-linear-expression-task";

        const heading = document.createElement("h2");
        heading.textContent = "Your turn — choose δ";
        const attemptLabel = document.createElement("span");
        attemptLabel.className = "guided-attempt-label";
        attemptLabel.textContent = `Attempt ${deltaChoiceAttempt}`;
        const headingRow = document.createElement("div");
        headingRow.className = "guided-question-heading";
        headingRow.append(heading, attemptLabel);

        const prompt = document.createElement("p");
        prompt.textContent = "We want 2δ to be no greater than ε. What is the largest convenient value of δ?";
        const equation = document.createElement("div");
        equation.className = "guided-fill-equation";

        const left = document.createElement("span");
        left.textContent = "2δ";
        const relation = document.createElement("select");
        relation.setAttribute("aria-label", "Relationship between 2 delta and epsilon");
        ["=", ">"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            relation.appendChild(option);
        });
        const coefficient = document.createElement("input");
        coefficient.type = "text";
        coefficient.inputMode = "decimal";
        coefficient.autocomplete = "off";
        coefficient.placeholder = "number";
        coefficient.setAttribute("aria-label", "Coefficient of epsilon");
        coefficient.style.width = "100px";
        const epsilon = document.createElement("span");
        epsilon.textContent = "ε";
        equation.append(left, relation, coefficient, epsilon);

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        feedback.setAttribute("aria-live", "polite");

        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check my Answer";
        check.addEventListener("click", () => {
            const rawCoefficient = coefficient.value.trim();
            const value = Number(rawCoefficient);
            if (!rawCoefficient || !Number.isFinite(value)) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Enter the number multiplying ε.";
                coefficient.focus();
                return;
            }

            const relationCorrect = relation.value === "=";
            const coefficientCorrect = value === 1;
            feedback.hidden = false;

            if (relationCorrect && coefficientCorrect) {
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Correct! The largest convenient choice is 2δ = ε.";
                relation.disabled = true;
                coefficient.disabled = true;
                check.disabled = true;
                check.hidden = true;
                addDialogue("student", "2δ = ε.");
                stepCount.textContent = "Step 4 · Stage 5 explanation complete";
                progressFill.style.width = "98%";
                currentQuestion = null;
                sequence = [
                    () => addDialogue("teacher", "Exactly. And notice that our target is still a strict inequality: 2|x − 3| < 2δ = ε. The first inequality is strict, so the whole expression is less than ε."),
                    () => addDialogue("student", "Why don't we use < ?"),
                    () => addDialogue("teacher", "We can use < as well. That would give 2δ < ε, which is also enough to make 2|x − 3| < ε."),
                    () => addDialogue("teacher", "However, the question asks for the largest convenient value of δ."),
                    () => addDialogue("teacher", "Choosing 2δ = ε gives the largest value, δ = ε/2, while the strict inequality 2|x − 3| < 2δ still ensures that the expression is less than ε."),
                    () => addDialogue("student", "I see."),
                    () => addDialogue("teacher", "Therefore, choosing δ = ε/2 completes the key step of the proof."),
                    () => addDialogue("student", "Can we fill in the blank now?"),
                    () => addDialogue("teacher", "Yes. Let's fill in the blank in Step 2.")
                ];
                sequenceIndex = 0;
                nextButton.hidden = false;
                nextButton.textContent = "Next";
                nextButton.focus();
            } else {
                feedback.className = "guided-feedback incorrect";
                if (!relationCorrect && !coefficientCorrect) {
                    feedback.textContent = "Check both the relationship and the coefficient of ε.";
                } else if (!relationCorrect) {
                    feedback.textContent = "The coefficient is correct. To choose the largest convenient value, make 2δ reach the ε bound exactly.";
                } else {
                    feedback.textContent = "The equality is correct. What number multiplying ε makes the right-hand side equal to ε itself?";
                }
                deltaChoiceAttempt += 1;
                attemptLabel.textContent = `Attempt ${deltaChoiceAttempt}`;
                scrollToLatest();
                if (!relationCorrect) relation.focus();
                else coefficient.focus();
            }
            scrollToLatest();
        });

        card.append(headingRow, prompt, equation, feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
        relation.focus();
    }

    let deltaEpsilonBlankAttempt = 0;

    let guidedProofCalculator = null;

    function updateGuidedProofVisualization() {
        const slider = document.getElementById("guidedEpsilonSlider");
        const epsilon = Number(slider.value);
        const delta = epsilon / 2;
        document.getElementById("guidedEpsilonValue").textContent = epsilon.toFixed(1);
        document.getElementById("guidedVerticalTolerance").textContent = epsilon.toFixed(1);
        document.getElementById("guidedHorizontalTolerance").textContent = delta.toFixed(2);

        if (!guidedProofCalculator || !window.Desmos) return;
        guidedProofCalculator.setExpressions([
            { id: "epsilon", latex: `\\varepsilon=${epsilon}`, hidden: true },
            { id: "delta", latex: "\\delta=\\varepsilon/2", hidden: true },
            { id: "function", latex: "y=2x-1", color: "#3478F6", lineWidth: 4, label: "f(x)", showLabel: true, labelSize: "1.2" },
            { id: "tolerance-region", latex: "polygon((3-\\delta,5-\\varepsilon),(3+\\delta,5-\\varepsilon),(3+\\delta,5+\\varepsilon),(3-\\delta,5+\\varepsilon))", color: "#3478F6", fillOpacity: 0.12, lineOpacity: 0 },
            { id: "left-bound", latex: "x=3-\\delta", color: "#16A394", lineStyle: Desmos.Styles.DASHED, lineWidth: 2 },
            { id: "right-bound", latex: "x=3+\\delta", color: "#16A394", lineStyle: Desmos.Styles.DASHED, lineWidth: 2 },
            { id: "upper-bound", latex: "y=5+\\varepsilon", color: "#E0A04B", lineStyle: Desmos.Styles.DASHED, lineWidth: 2 },
            { id: "lower-bound", latex: "y=5-\\varepsilon", color: "#E0A04B", lineStyle: Desmos.Styles.DASHED, lineWidth: 2 },
            { id: "epsilon-length", latex: "segment((3,5),(3,5+\\varepsilon))", color: "#E09A32", lineWidth: 5 },
            { id: "delta-length", latex: "segment((3,5),(3+\\delta,5))", color: "#244A73", lineWidth: 5 },
            { id: "limit-point", latex: "(3,5)", color: "#244A73", pointSize: 9, showLabel: true, label: "(3, 5)", labelSize: "1.2", labelPlacement: "above" },
            { id: "center-x", latex: "x=3", color: "#244A73", lineOpacity: 0.35 }
        ]);
        updateGuidedProofOverlayLabels();
        applyGuidedProofZoom();
        guidedProofCalculator.resize();
    }

    function updateGuidedProofOverlayLabels() {
        if (!guidedProofCalculator) return;
        const epsilon = Number(document.getElementById("guidedEpsilonSlider").value);
        const delta = epsilon / 2;
        const epsilonLabel = document.getElementById("guidedEpsilonGraphLabel");
        const deltaLabel = document.getElementById("guidedDeltaGraphLabel");
        const epsilonPoint = guidedProofCalculator.mathToPixels({ x: 3, y: 5 + epsilon });
        const deltaPoint = guidedProofCalculator.mathToPixels({ x: 3 - delta, y: 5 });
        epsilonLabel.textContent = epsilon.toFixed(1);
        epsilonLabel.style.left = `${epsilonPoint.x}px`;
        epsilonLabel.style.top = `${epsilonPoint.y - 12}px`;
        deltaLabel.textContent = delta.toFixed(2);
        deltaLabel.style.left = `${deltaPoint.x - 12}px`;
        deltaLabel.style.top = `${deltaPoint.y}px`;
    }

    let guidedProofZoom = 1;

    function applyGuidedProofZoom() {
        if (!guidedProofCalculator) return;
        const slider = document.getElementById("guidedEpsilonSlider");
        const epsilon = Number(slider.value);
        const delta = epsilon / 2;
        const halfWidth = (delta + 1.2) / guidedProofZoom;
        const halfHeight = (epsilon + 1.5) / guidedProofZoom;
        guidedProofCalculator.setMathBounds({
            left: 3 - halfWidth,
            right: 3 + halfWidth,
            bottom: 5 - halfHeight,
            top: 5 + halfHeight
        });
    }

    function startGuidedProofVisualization() {
        const visual = document.getElementById("guidedProofVisual");
        visual.hidden = false;
        if (!guidedProofCalculator && window.Desmos) {
            guidedProofCalculator = Desmos.GraphingCalculator(
                document.getElementById("guidedProofDesmos"),
                {
                    expressions: false,
                    settingsMenu: false,
                    zoomButtons: false,
                    lockViewport: false,
                    showResetButtonOnGraphpaper: true,
                    projectorMode: true,
                    expressionsCollapsed: true,
                    pointsOfInterest: false,
                    trace: false,
                    fontSize: 16,
                    xAxisLabel: "x",
                    yAxisLabel: "y"
                }
            );
            guidedProofCalculator.observe("graphpaperBounds", updateGuidedProofOverlayLabels);
        }
        updateGuidedProofVisualization();
        document.getElementById("guidedEpsilonSlider").addEventListener("input", () => {
            guidedProofZoom = 1;
            updateGuidedProofVisualization();
        });
        document.getElementById("guidedProofZoomIn").addEventListener("click", () => {
            guidedProofZoom = Math.min(guidedProofZoom * 1.25, 4);
            applyGuidedProofZoom();
        });
        document.getElementById("guidedProofZoomOut").addEventListener("click", () => {
            guidedProofZoom = Math.max(guidedProofZoom / 1.25, 0.6);
            applyGuidedProofZoom();
        });
        stepCount.textContent = "Visualize complete";
        nextButton.hidden = false;
        nextButton.textContent = "Next";
        visual.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    const proofNoteEntries = [
        "Given ε > 0",
        "Step 2: Choose δ = ______ (in terms of ε).",
        "Suppose 0 < |x − 3| < δ",
        "Check |2x − 1 − 5| = 2|x − 3| < 2δ = ε",
        "Since ε is arbitrary, the ε–δ definition is satisfied. Therefore, the limit of 2x − 1 as x approaches 3 equals 5."
    ];
    let proofNoteCount = 0;

    function flyTextIntoProofNote(sourceElement, text, landedEntry = null) {
        const note = document.getElementById("guidedNoteTab");
        if (!note) return;
        const from = sourceElement?.getBoundingClientRect();
        const to = note.getBoundingClientRect();
        const flyer = document.createElement("div");
        flyer.className = "guided-note-flying-text";
        flyer.textContent = text;
        flyer.style.left = `${from ? from.left : window.innerWidth * 0.5}px`;
        flyer.style.top = `${from ? from.top : window.innerHeight * 0.5}px`;
        document.body.appendChild(flyer);
        const startX = from ? from.left : window.innerWidth * 0.5;
        const startY = from ? from.top : window.innerHeight * 0.5;
        const endX = to.left + to.width / 2 - 80;
        const endY = to.top + to.height / 2 - 18;
        flyer.animate([
            { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
            { transform: `translate(${endX-startX}px,${endY-startY}px) scale(.28) rotate(8deg)`, opacity: .15 }
        ], { duration: 850, easing: "cubic-bezier(.18,.78,.22,1)", fill: "forwards" })
        .onfinish = () => {
            flyer.remove();
            if (landedEntry) landedEntry.classList.add("is-arrived");
        };
        note.classList.remove("is-catching");
        void note.offsetWidth;
        setTimeout(() => note.classList.add("is-catching"), 620);
        setTimeout(() => note.classList.remove("is-catching"), 1150);
    }

    function addProofNoteEntry(index, sourceElement = null, flyingText = proofNoteEntries[index - 1]) {
        const content = document.getElementById("guidedNoteContent");
        if (!content || content.querySelector(`.guided-note-row[data-proof-index="${index}"]`)) return;
        const placeholder = content.querySelector(".guided-note-placeholder");
        if (placeholder) placeholder.remove();
        const entry = document.createElement("p");
        entry.className = "guided-note-entry";
        const row = document.createElement("div");
        row.className = "guided-note-row";
        row.dataset.proofIndex = String(index);
        const circle = document.createElement("span");
        circle.className = "guided-note-circle";
        circle.textContent = String(index);
        entry.textContent = proofNoteEntries[index - 1];
        row.append(circle, entry);
        content.appendChild(row);
        if (sourceElement) flyTextIntoProofNote(sourceElement, flyingText, entry);
        else requestAnimationFrame(() => entry.classList.add("is-arrived"));
        proofNoteCount = Math.max(proofNoteCount, index);
    }

    function updateProofNoteEntry(index, newText, sourceElement = null, flyingText = newText) {
        const entry = document.querySelector(`.guided-note-row[data-proof-index="${index}"] .guided-note-entry`);
        if (!entry) return;
        proofNoteEntries[index - 1] = newText;
        entry.textContent = newText;
        entry.classList.remove("is-arrived");
        if (sourceElement) flyTextIntoProofNote(sourceElement, flyingText, entry);
        requestAnimationFrame(() => entry.classList.add("is-arrived"));
    }

    function openProofNote() {
        document.getElementById("guidedNoteBackdrop").hidden = false;
        document.getElementById("guidedNoteModal").hidden = false;
    }

    function closeProofNote() {
        document.getElementById("guidedNoteBackdrop").hidden = true;
        document.getElementById("guidedNoteModal").hidden = true;
    }

    document.getElementById("guidedNoteTab").addEventListener("click", openProofNote);
    document.getElementById("guidedNoteClose").addEventListener("click", closeProofNote);
    document.getElementById("guidedNoteBackdrop").addEventListener("click", closeProofNote);

    function revealCompletedProofBelowGraph() {
        const target = document.getElementById("guidedCompletedProof");
        const note = document.getElementById("guidedProofNote");
        const content = document.getElementById("guidedCompletedProofContent");
        if (!target || !content) return;

        // Reveal and lay out the destination before calculating any flight paths.
        target.hidden = false;
        content.innerHTML = "";
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        const rows = proofNoteEntries.map((text, index) => {
            const row = document.createElement("div");
            row.className = "guided-note-row guided-final-proof-row";
            row.dataset.proofIndex = String(index + 1);
            const circle = document.createElement("span");
            circle.className = "guided-note-circle";
            circle.textContent = String(index + 1);
            const entry = document.createElement("p");
            entry.className = "guided-note-entry";
            entry.textContent = text;
            row.append(circle, entry);
            content.appendChild(row);
            return { row, entry, text };
        });

        requestAnimationFrame(() => {
            rows.forEach(({ row, entry, text }, index) => {
                const destination = entry.getBoundingClientRect();
                const noteTab = document.getElementById("guidedNoteTab");
                const source = noteTab.getBoundingClientRect();
                const flyer = document.createElement("div");
                flyer.className = "guided-note-flying-text";
                flyer.textContent = text;
                flyer.style.left = source.left + "px";
                flyer.style.top = source.top + "px";
                document.body.appendChild(flyer);
                const dx = destination.left - source.left;
                const dy = destination.top - source.top;
                flyer.animate([
                    { transform: "translate(0,0) scale(.72)", opacity: 1 },
                    { transform: `translate(${dx}px,${dy}px) scale(.9)`, opacity: 1 }
                ], {
                    duration: 950,
                    delay: index * 180,
                    easing: "cubic-bezier(.18,.78,.22,1)",
                    fill: "forwards"
                }).onfinish = () => {
                    flyer.remove();
                    entry.classList.add("is-arrived");
                };
            });
        });

        note?.classList.remove("is-active");
        stepCount.textContent = "Proof Summary · Complete";
        nextButton.hidden = true;
    }

    function startProofSummaryDemo() {
        document.getElementById("guidedProofVisual").hidden = true;
        document.getElementById("guidedProofNote").classList.add("is-active");
        stepCount.textContent = "Visualize complete";
        nextButton.hidden = true;
    }

    // Console demo hook: jump directly to the Part 7 visualization.
    window.addEventListener("pp:demo-proof-visualize", () => {
        document.dispatchEvent(new CustomEvent("guidedprovingrequested"));
        startGuidedProofVisualization();
    });

    function addDeltaEpsilonBlankQuestion() {
        deltaEpsilonBlankAttempt += 1;
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question guided-linear-expression-task";

        const heading = document.createElement("h2");
        heading.textContent = "Fill in the blank";
        const attemptLabel = document.createElement("span");
        attemptLabel.className = "guided-attempt-label";
        attemptLabel.textContent = `Attempt ${deltaEpsilonBlankAttempt}`;
        const headingRow = document.createElement("div");
        headingRow.className = "guided-question-heading";
        headingRow.append(heading, attemptLabel);

        const prompt = document.createElement("p");
        prompt.textContent = "Fill in the blank in Step 2:";
        const equation = document.createElement("div");
        equation.className = "guided-fill-equation";
        const delta = document.createElement("span");
        delta.textContent = "δ =";
        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.autocomplete = "off";
        input.spellcheck = false;
        input.placeholder = "fraction or decimal";
        input.setAttribute("aria-label", "Coefficient multiplying epsilon");
        input.style.width = "150px";
        const epsilon = document.createElement("span");
        epsilon.textContent = "ε";
        equation.append(delta, input, epsilon);

        const hint = document.createElement("p");
        hint.className = "guided-key-hint";
        hint.textContent = "Enter a fraction such as 1/2 or its decimal equivalent.";
        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        feedback.setAttribute("aria-live", "polite");

        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check my Answer";
        check.addEventListener("click", () => {
            const raw = input.value.trim().replace(/\s+/g, "");
            let value = NaN;
            const fractionMatch = raw.match(/^([+-]?\d+)\/(\d+)$/);
            const decimalMatch = raw.match(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/);

            if (fractionMatch) {
                const numerator = Number(fractionMatch[1]);
                const denominator = Number(fractionMatch[2]);
                if (denominator !== 0) value = numerator / denominator;
            } else if (decimalMatch) {
                value = Number(raw);
            }

            if (!Number.isFinite(value)) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Please enter a valid fraction or decimal, such as 1/2 or 0.5. The denominator cannot be zero.";
                input.focus();
                return;
            }

            feedback.hidden = false;
            if (Math.abs(value - 0.5) < 1e-10) {
                feedback.className = "guided-feedback correct";
                feedback.textContent = "Correct! δ = 1/2 ε, which is the same as δ = ε/2.";
                input.disabled = true;
                check.disabled = true;
                check.hidden = true;
                hint.hidden = true;
                stepCount.textContent = "Step 5 · Finalize the proof";
                progressFill.style.width = "100%";
                currentQuestion = null;
                sequence = [
                    () => {
                        const row = addDialogue("student", "δ = 1/2 ε.");
                        updateProofNoteEntry(2, "Choose δ = 1/2 ε", row.querySelector(".guided-chat-bubble"), "δ = 1/2 ε.");
                    },
                    () => addDialogue("teacher", "Exactly. You have found the value of δ in terms of ε."),
                    () => addDialogue("teacher", "Now substitute δ = ε/2 into the inequality we established:"),
                    () => {
                        const row = addDialogue("teacher", "This gives us the required bound:", String.raw`|2x-1-5| < 2\delta = 2(\frac{\varepsilon}{2}) = \varepsilon.`);
                        addProofNoteEntry(4, row.querySelector(".guided-chat-bubble"));
                    },
                    () => {
                        const row = addDialogue(
                            "teacher",
                            "Since ε is arbitrary, the ε–δ definition is satisfied. Therefore, we can conclude that:",
                            String.raw`\lim_{x\to 3}(2x-1)=5.`
                        );
                        addProofNoteEntry(5, row.querySelector(".guided-chat-bubble"), "Since ε is arbitrary, the ε–δ definition is satisfied. Therefore, the limit of 2x − 1 as x approaches 3 equals 5.");
                    },
                     () => {
                        stepCount.textContent = "Step 5 · Proof complete";
                        nextButton.hidden = false;
                        nextButton.textContent = "Visualize";
                        if (keyHint) keyHint.textContent = "Select Visualize to explore how ε and δ are related.";
                    }
                ];
                sequenceIndex = 0;
                showSequenceStep();
            } else {
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Not quite. δ should be half of ε. Check the coefficient and try again.";
                deltaEpsilonBlankAttempt += 1;
                attemptLabel.textContent = `Attempt ${deltaEpsilonBlankAttempt}`;
                input.focus();
                input.select();
            }
            scrollToLatest();
        });

        card.append(headingRow, prompt, equation, hint, feedback, check);
        chat.appendChild(card);
        currentQuestion = card;
        nextButton.hidden = true;
        scrollToLatest();
        input.focus();
    }

    function startStepFourStageFive() {
        stepCount.textContent = "Step 4 · Stage 5";
        progressFill.style.width = "97%";
        sequence = [
            () => addDialogue(
                "teacher",
                "We have shown that |(2x − 1) − 5| = 2|x − 3| < 2δ. Now we need this expression to be less than ε."
            ),
            () => addDialogue(
                "teacher",
                "What is the largest convenient value of δ that makes 2δ no greater than ε?"
            ),
            () => addDeltaChoiceQuestion()
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    function startStepFourStageThree() {
        stepCount.textContent = "Step 4 · Stage 3";
        progressFill.style.width = "85%";
        sequence = [
            () => addDialogue(
                "teacher",
                "Now that we have simplified the expression, let’s rewrite it by factoring out the common factor."
            ),
            () => addCommonFactorQuestion()
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    function startStepFourStageTwo() {
        sequence = [
            () => addDialogue(
                "teacher",
                "Now simplify (2x−1)−5. Enter your answer in the textbox. Remember, your expression should be in the form ax+b or ax−b."
            ),
            () => addLinearExpressionTask()
        ];
        sequenceIndex = 0;
        showSequenceStep();
    }

    // Use document-level capture so Enter also works when focus is on the
    // page body rather than inside the chat section (e.g. the first Next).
    document.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.repeat || section.hidden) return;
        const target = event.target;

        // The final Visualize action must be activated by an intentional mouse/touch click.
        if (nextButton.textContent.trim() === "Visualize" && !nextButton.hidden) {
            event.preventDefault();
            return;
        }

        if (target instanceof HTMLButtonElement && section.contains(target)) {
            event.preventDefault();
            target.click();
            return;
        }

        // When a retry prompt is visible, Enter starts a fresh attempt
        // even if focus is still on the previously locked textbox.
        const retryButton = section.querySelector(".guided-retry-button:not([hidden]):not([disabled])");
        if (retryButton) {
            event.preventDefault();
            retryButton.click();
            return;
        }

        if (target instanceof HTMLInputElement && section.contains(target)) {
            const card = target.closest(".guided-chat-question");
            const check = card?.querySelector('button:not([hidden]):not(.guided-retry-button)');
            if (check && !check.disabled) {
                event.preventDefault();
                check.click();
            }
            return;
        }

        // Native select controls commit their highlighted option on keyup.
        if (target instanceof HTMLSelectElement && section.contains(target)) return;

        if (!nextButton.hidden && !currentQuestion) {
            event.preventDefault();
            nextButton.click();
        }
    }, true);

    document.addEventListener("keyup", event => {
        if (event.key !== "Enter" || !(event.target instanceof HTMLSelectElement)) return;
        if (!section.contains(event.target) || section.hidden) return;
        const card = event.target.closest(".guided-chat-question");
        const check = card?.querySelector('button:not([hidden]):not(.guided-retry-button)');
        if (check && !check.disabled) check.click();
    }, true);

    nextButton.addEventListener("click", () => {
        if (section.hidden) return;
        if (sequence.length && sequenceIndex < sequence.length) {
            showSequenceStep();
            return;
        }
        if (currentQuestion) return;
        if (nextButton.textContent === "Start") {
            startStepOne();
            return;
        }
        if (stepOneComplete && !stepTwoStarted) {
            startStepTwo();
            return;
        }
        if (stepTwoStarted && stepCount.textContent.startsWith("Step 2")) {
            startStepThree();
            return;
        }
        if (stepCount.textContent.startsWith("Step 3")) {
            startStepFourStageOne();
            return;
        }
        if (stepCount.textContent === "Step 4 · Stage 2 complete") {
            startStepFourStageThree();
            return;
        }
        if (stepCount.textContent === "Step 4 · Stage 3 · Common factor") {
            sequence = [() => addDialogue("teacher", "Now use that common factor to rewrite the expression in the form a|x−b|.") , () => addFactoredFormQuestion()];
            sequenceIndex = 0;
            showSequenceStep();
            return;
        }
        if (stepCount.textContent === "Step 4 · Stage 3 complete") {
            startStepFourStageFour();
            return;
        }
        if (stepCount.textContent === "Step 4 · Stage 4 complete") {
            startStepFourStageFive();
            return;
        }
        if (stepCount.textContent === "Step 4 · Stage 5 explanation complete") {
            sequence = [() => addDeltaEpsilonBlankQuestion()];
            sequenceIndex = 0;
            showSequenceStep();
            return;
        }
        if (stepCount.textContent === "Step 5 · Proof complete") {
            startGuidedProofVisualization();
            return;
        }
        if (stepCount.textContent === "Visualize complete") {
            revealCompletedProofBelowGraph();
            return;
        }
        if (stepCount.textContent.startsWith("Step 4")) {
            startStepFourStageTwo();
        }
    });

    chat.innerHTML = "";
    roundNumber = 0;
    sequence = [];
    sequenceIndex = 0;
    currentQuestion = null;
    stepCount.textContent = "Ready to begin · Step 1";
    progressFill.style.width = "0%";
    nextButton.hidden = false;
    nextButton.textContent = "Start";
})();document.addEventListener("part3requested", async () => {
    currentPart = "part3";

    checkpoints = checkpointSets.part3;
    passedCheckpoints.clear();
    activeCheckpoint = null;

    updatePlayerMode("normal");
    checkpointArea.hidden = true;

    await loadSubtitles("part3");

    const part3Video = "Videos/game-intro.mp4";

    video.pause();
    video.src = part3Video;
    video.load();

    document.getElementById("section-title").textContent = "The ε-δ Challenge";

    const startPart3Video = () => {
        video.currentTime = 0;
        video.play().catch(error => {
            console.error("Part 3 video playback error:", error);
        });
    };

    if (video.readyState >= 1) {
        startPart3Video();
    } else {
        video.addEventListener("loadedmetadata", startPart3Video, { once: true });
    }
});

document.getElementById("startFunctionButton").addEventListener("click", () => {
    document.getElementById("p3IntroEndContent").hidden = true;
    document.getElementById("p3FunctionContent").hidden = false;

    updateQuadraticFunction();
});

function updateQuadraticFunction() {
    let A = Number(sliderA.value);
    const B = Number(sliderB.value);
    const C = Number(sliderC.value);

    // A cannot be zero
    if (A === 0) {
        A = 1;
        sliderA.value = 1;
    }

    valueA.textContent = A;
    valueB.textContent = B;
    valueC.textContent = C;

    let equation = `f(x) = ${A === 1 ? "" : A === -1 ? "-" : A}x^2`;

    if (B === 1) {
        equation += " + x";
    } else if (B === -1) {
        equation += " - x";
    } else if (B > 1) {
        equation += ` + ${B}x`;
    } else if (B < -1) {
        equation += ` - ${Math.abs(B)}x`;
    }

    if (C > 0) {
        equation += ` + ${C}`;
    } else if (C < 0) {
        equation += ` - ${Math.abs(C)}`;
    }

    quadraticFunction.textContent = `\\(${equation}\\)`;

    if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([quadraticFunction]);
    }
}

/*
function initializeDesmos(A, B, C) {

    if (typeof Desmos === "undefined") {
        console.error("Desmos API has not loaded.");
        return;
    }

    const calculatorElement = document.getElementById("desmosCalculator");

    console.log("Desmos container:", calculatorElement);
    console.log("Container size:", calculatorElement.getBoundingClientRect());

    if (desmosCalculator) {
        desmosCalculator.destroy();
    }

    desmosCalculator = Desmos.GraphingCalculator(calculatorElement, {
        expressions: false,
        expressionsTopbar: false,
        keypad: false,
        settingsMenu: false,
        zoomButtons: false,
        showResetButtonOnGraphpaper: false,
        projectorMode: false,
        fontSize: 18,
        // lockViewport: true
    });

    const functionValueAtOne = A + B + C;

    // Graph the quadratic function
    desmosCalculator.setExpression({
        id: "quadraticFunction",
        latex: `y=${A}x^2+(${B})x+(${C})`,
        color: "#244A73",
        lineWidth: 3
    });

    // Plot the point (1, f(1))
    desmosCalculator.setExpression({
        id: "limitPoint",
        latex: `(1,${functionValueAtOne})`,
        color: "#E08A45",
        pointSize: 10,
        showLabel: true,
        label: "(1, f(1))",
    });

    // Center the viewport at (1, f(1))
    desmosCalculator.setMathBounds({
        left: -4,
        right: 6,
        bottom: functionValueAtOne - 5,
        top: functionValueAtOne + 5
    });
}
*/


function initializeDesmos(A, B, C, roundIndex = 0) {
    const calculatorElement = document.getElementById("desmosCalculator");

    // Remove the previous drag control before rebuilding the graph.
    calculatorElement.querySelectorAll(".delta-line-drag-rail").forEach(rail => rail.remove());

    if (desmosCalculator) {
        desmosCalculator.destroy();
    }

    const limitValue = A + B + C;
    const challengeEpsilons = [1, 0.5, 0.25];
    const epsilon = challengeEpsilons[roundIndex];
    const initialDelta = 0.5;

    // Find the first x-distance from 1 where |f(x) - f(1)| reaches epsilon.
    // With h = x - 1, the boundary equations are:
    // A*h^2 + (2A + B)*h = epsilon and = -epsilon.
    function calculateMaximumDelta(a, b, eps) {
        const linearCoefficient = 2 * a + b;
        const boundaryDistances = [];

        [eps, -eps].forEach(boundaryValue => {
            const discriminant =
                linearCoefficient ** 2 + 4 * a * boundaryValue;

            if (discriminant < 0) return;

            const squareRoot = Math.sqrt(Math.max(0, discriminant));
            const roots = [
                (-linearCoefficient - squareRoot) / (2 * a),
                (-linearCoefficient + squareRoot) / (2 * a)
            ];

            roots.forEach(root => {
                if (Number.isFinite(root) && Math.abs(root) > 1e-10) {
                    boundaryDistances.push(Math.abs(root));
                }
            });
        });

        if (boundaryDistances.length === 0) {
            throw new Error("Unable to calculate the maximum delta.");
        }

        return Math.min(...boundaryDistances);
    }

    const targetDelta = calculateMaximumDelta(A, B, epsilon);
    const toleranceRate = roundIndex === 0 ? 0.025 : 0.05;
    const targetDeltaTolerance = targetDelta * toleranceRate;
    const lowerAcceptableDelta = Math.max(0, targetDelta - targetDeltaTolerance);
    const upperAcceptableDelta = targetDelta + targetDeltaTolerance;
    const isInstantFeedbackRound = roundIndex === 0;
    const checkButton = document.getElementById("checkDeltaButton");
    const nextRoundButton = document.getElementById("nextDeltaRoundButton");
    let checkAttempts = 0;
    let instantFeedbackEnabled = isInstantFeedbackRound;
    let hasReachedMaximum = false;

    checkButton.hidden = isInstantFeedbackRound;
    checkButton.disabled = false;
    checkButton.textContent = "Check My Answer";
    // Round 3 uses the same Next button to open the Part 3 completion video.
    nextRoundButton.hidden = false;
    nextRoundButton.textContent = roundIndex === challengeEpsilons.length - 1 ? "Next" : "Next Round";
    nextRoundButton.disabled = true;
    document.getElementById("challengeRoundLabel").textContent =
        `Round ${roundIndex + 1} of ${challengeEpsilons.length}`;

    const minDelta = 0.001;
    const maxDelta = 5;
    const minLeftX = 1 - maxDelta;
    const maxLeftX = 1 - minDelta;
    let currentLeftX = 1 - initialDelta;

    desmosCalculator = Desmos.GraphingCalculator(calculatorElement, {
        expressions: false,
        expressionsTopbar: false,
        keypad: false,
        settingsMenu: false,
        zoomButtons: false,
        showResetButtonOnGraphpaper: false,
        projectorMode: true,
        fontSize: 18,
        lockViewport: false
    });

    desmosCalculator.setExpression({
        id: "quadraticFunction",
        latex: `y=${A}x^2+(${B})x+(${C})`,
        color: "#244A73",
        lineWidth: 3
    });

    desmosCalculator.setExpression({
        id: "limitPoint",
        latex: `(1,${limitValue})`,
        color: "#E08A45",
        pointStyle: Desmos.Styles.OPEN,
        pointSize: 10,
        showLabel: false
    });

    desmosCalculator.setExpression({
        id: "epsilonBand",
        latex: `${limitValue - epsilon}<=y<=${limitValue + epsilon}`,
        color: "#FBE1DE",
        fillOpacity: 0.55,
        lineOpacity: 0
    });

    desmosCalculator.setExpression({
        id: "deltaBand",
        latex: "p<=x<=2-p",
        color: "#FEFBD4",
        fillOpacity: 0.65,
        lineOpacity: 0
    });

    desmosCalculator.setExpression({
        id: "deltaPosition",
        latex: `p=${currentLeftX}`,
        sliderBounds: { min: String(minLeftX), max: String(maxLeftX) },
        secret: true
    });

    desmosCalculator.setExpression({
        id: "leftDeltaLine",
        latex: "x=p",
        color: "#E08A45",
        lineStyle: Desmos.Styles.DASHED,
        lineWidth: 2
    });

    desmosCalculator.setExpression({
        id: "rightDeltaLine",
        latex: "x=2-p",
        color: "#E08A45",
        lineStyle: Desmos.Styles.DASHED,
        lineWidth: 2
    });

    desmosCalculator.setMathBounds({
        left: -4.5,
        right: 6.5,
        bottom: limitValue - 5,
        top: limitValue + 5
    });

    const dragRail = document.createElement("div");
    dragRail.className = "delta-line-drag-rail";
    dragRail.setAttribute("aria-label", "Drag the left dashed line to adjust delta");
    dragRail.setAttribute("role", "slider");
    dragRail.setAttribute("aria-valuemin", String(minDelta));
    dragRail.setAttribute("aria-valuemax", String(maxDelta));
    dragRail.setAttribute("aria-valuenow", String(initialDelta));
    calculatorElement.appendChild(dragRail);

    function isDeltaAtMaximum(delta) {
        return delta >= lowerAcceptableDelta && delta <= upperAcceptableDelta;
    }

    function updateDeltaDisplay() {
        const delta = 1 - currentLeftX;
        document.getElementById("challengeDelta").textContent =
            `δ = ${delta.toFixed(3)}`;
        window.currentChallengeDelta = delta;
        dragRail.setAttribute("aria-valuenow", String(delta));

        const feedback = document.getElementById("challengeFeedback");
        const isCorrect = isDeltaAtMaximum(delta);

        if (instantFeedbackEnabled) {
            if (isCorrect) {
                feedback.textContent = "Great! You found the maximum δ.";
                feedback.classList.remove("is-error");
                feedback.classList.add("is-success");
            } else if (delta < lowerAcceptableDelta) {
                feedback.textContent = "δ is too small. Increase δ.";
                feedback.classList.remove("is-success");
                feedback.classList.add("is-error");
            } else {
                feedback.textContent = "δ is too large. Decrease δ.";
                feedback.classList.remove("is-success");
                feedback.classList.add("is-error");
            }
        } else {
            feedback.textContent = "Adjust δ, then select Check My Answer.";
            feedback.classList.remove("is-success", "is-error");
        }

        // Later rounds require an explicit Check My Answer attempt before
        // the Next button can become available. After two failed checks,
        // instant feedback is enabled and can unlock it once the delta is correct.
        hasReachedMaximum =
            isCorrect && (isInstantFeedbackRound || instantFeedbackEnabled);
        nextRoundButton.disabled = !hasReachedMaximum;
    }

    function updateDragRailPosition() {
        if (!desmosCalculator || !desmosCalculator.graphpaperBounds) return;

        const bounds = desmosCalculator.graphpaperBounds.pixelCoordinates;
        const linePixel = desmosCalculator.mathToPixels({ x: currentLeftX, y: 0 });
        const railWidth = 28;

        dragRail.style.left = `${linePixel.x - railWidth / 2}px`;
        dragRail.style.top = `${bounds.top}px`;
        dragRail.style.height = `${bounds.bottom - bounds.top}px`;
    }

    function setLeftBoundaryFromPointer(event) {
        const rect = calculatorElement.getBoundingClientRect();
        const mathPoint = desmosCalculator.pixelsToMath({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        });

        currentLeftX = Math.max(minLeftX, Math.min(maxLeftX, mathPoint.x));

        desmosCalculator.setExpression({
            id: "deltaPosition",
            latex: `p=${currentLeftX}`,
            sliderBounds: { min: String(minLeftX), max: String(maxLeftX) },
            secret: true
        });

        updateDeltaDisplay();
        updateDragRailPosition();
    }

    dragRail.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        dragRail.setPointerCapture(event.pointerId);
        setLeftBoundaryFromPointer(event);
    });

    dragRail.addEventListener("pointermove", (event) => {
        if (!dragRail.hasPointerCapture(event.pointerId)) return;
        event.preventDefault();
        setLeftBoundaryFromPointer(event);
    });

    dragRail.addEventListener("pointerup", (event) => {
        if (dragRail.hasPointerCapture(event.pointerId)) {
            dragRail.releasePointerCapture(event.pointerId);
        }
    });

    dragRail.addEventListener("pointercancel", (event) => {
        if (dragRail.hasPointerCapture(event.pointerId)) {
            dragRail.releasePointerCapture(event.pointerId);
        }
    });

    checkButton.onclick = () => {
        if (instantFeedbackEnabled || checkAttempts >= 2) return;

        checkAttempts += 1;
        const delta = 1 - currentLeftX;

        if (isDeltaAtMaximum(delta)) {
            instantFeedbackEnabled = true;
            hasReachedMaximum = true;
            document.getElementById("challengeFeedback").textContent =
                "Great! You found the maximum δ.";
            document.getElementById("challengeFeedback").classList.remove("is-error");
            document.getElementById("challengeFeedback").classList.add("is-success");
            nextRoundButton.disabled = false;
            checkButton.disabled = true;
            checkButton.textContent = "Answer Checked";
            return;
        }

        if (checkAttempts < 2) {
            document.getElementById("challengeFeedback").textContent =
                delta < lowerAcceptableDelta
                    ? "Not quite. δ is too small. Try increasing it, then check again."
                    : "Not quite. δ is too large. Try decreasing it, then check again.";
            document.getElementById("challengeFeedback").classList.remove("is-success");
            document.getElementById("challengeFeedback").classList.add("is-error");
        } else {
            instantFeedbackEnabled = true;
            checkButton.disabled = true;
            checkButton.textContent = "Instant Feedback";
            document.getElementById("challengeFeedback").textContent =
                "Instant feedback is now on. Adjust δ until you find the maximum.";
            updateDeltaDisplay();
        }
    };

    nextRoundButton.onclick = () => {
        if (!hasReachedMaximum) return;

        if (roundIndex < challengeEpsilons.length - 1) {
            initializeDesmos(A, B, C, roundIndex + 1);
            return;
        }

        // Round 3 is complete: move directly to the Part 4 lesson video.
        part3GraphSection.hidden = true;
        learningVideoSection.hidden = false;
        document.dispatchEvent(new CustomEvent("part4requested"));
    };

    desmosCalculator.observe("graphpaperBounds", updateDragRailPosition);

    document.getElementById("challengeFunction").textContent =
        `f(x) = ${A}x² + (${B})x + (${C})`;
    document.getElementById("challengeLimit").textContent =
        `L = ${limitValue}`;
    document.getElementById("challengeEpsilon").textContent =
        `ε = ${epsilon}`;

    window.currentChallengeDelta = initialDelta;
    window.currentChallengeTargetDelta = targetDelta;
    updateDeltaDisplay();

    requestAnimationFrame(() => {
        desmosCalculator.resize();
        updateDragRailPosition();
    });
}

sliderA.addEventListener("input", updateQuadraticFunction);
sliderB.addEventListener("input", updateQuadraticFunction);
sliderC.addEventListener("input", updateQuadraticFunction);

let selectedQuadraticFunction = null;
let currentChallengeRound = 0;

document.getElementById("nextDeltaRoundButton").addEventListener("click", () => {
    if (!selectedQuadraticFunction || currentChallengeRound >= 2) return;

    currentChallengeRound += 1;
    const { A, B, C } = selectedQuadraticFunction;
    initializeDesmos(A, B, C, currentChallengeRound);
});

document.getElementById("submitFunctionButton").addEventListener("click", () => {
    const A = Number(sliderA.value);
    const B = Number(sliderB.value);
    const C = Number(sliderC.value);

    if (A === 0) {
        alert("A cannot be 0. Please choose another value.");
        return;
    }

    selectedQuadraticFunction = { A, B, C };
    currentChallengeRound = 0;

    // Disable coefficient sliders
    sliderA.disabled = true;
    sliderB.disabled = true;
    sliderC.disabled = true;

    // Hide the function setup
    document.getElementById("p3FunctionContent").hidden = true;

    // Switch from video section to Desmos section
    learningVideoSection.hidden = true;
    part3GraphSection.hidden = false;

    // Initialize Desmos
    // Wait until the graph section is visible
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            initializeDesmos(A, B, C, currentChallengeRound);
        });
    });

    // Disable submit button
    document.getElementById("submitFunctionButton").disabled = true;

    console.log("Selected quadratic function:", selectedQuadraticFunction);
});

// Display the initial function
updateQuadraticFunction();


 
// Part 5: sequential teacher-student dialogue
(() => {
    const section = document.getElementById("guidedSolvingSection");
    const chat = document.getElementById("guidedChat");
    const stepCount = document.getElementById("guidedStepCount");
    const progressFill = document.getElementById("guidedProgressFill");
    const nextButton = document.getElementById("guidedNextButton");
    const keyHint = document.querySelector(".guided-key-hint");
    const desmosDock = document.getElementById("guidedDesmosDock");
    const desmosElement = document.getElementById("guidedDesmosCalculator");
    let guidedDesmos = null;
    let activeVisualCard = null;
    let activeVisualExpressions = [];

    if (!section || !chat || !nextButton) return;

    const steps = [
        { role: "teacher", text: "Let’s begin by identifying what we need to find." },
        { role: "student", text: "We need the largest δ that keeps x close to 1, right?" },
        { role: "teacher", text: "Exactly. We’ll use the ε-condition to work out how large δ can be." },
        { role: "teacher", text: "Let’s start with the function for today’s mission." },
        { role: "teacher", text: "We are given this function:", math: "f(x) = x^2 + 1" },
        { role: "student", text: "And the point we are looking at is x = 1, right?" },
        { role: "teacher", text: "That’s right, because when x = 1, the function value is 2.", math: "f(1) = 1^2 + 1 = 2" },
        { role: "teacher", text: "So we want x to stay close to 1, while f(x) stays close to 2." },
        { role: "student", text: "How close does the function value need to be?" },
        { role: "teacher", text: "The question gives us ε = 0.19.", math: "\\varepsilon = 0.19" },
        { role: "teacher", text: "That means the distance between f(x) and 2 must be less than 0.19." },
        { role: "question", prompt: "Which inequality expresses that the function value must stay within 0.19 of 2?", options: [
            { value: "A", label: "|x − 1| < 0.19" },
            { value: "B", label: "|f(x) − 2| < 0.19" },
            { value: "C", label: "|f(x) − 1| < 0.19" }
        ], answer: "B" },
        { role: "student", text: "Got it! ε measures the distance between the function value and the target value." },
        { role: "teacher", text: "Exactly. We can write that requirement as:", math: "|f(x) - 2| < 0.19" },
        { role: "teacher", text: "Now let’s replace f(x) with the function we were given." },
        { role: "teacher", text: "And we get:", math: "|x^2 + 1 - 2| < 0.19" },
        { role: "visual", title: "Visualize the ε-condition", text: "The curve y = x² + 1 passes through (1, 2). The shaded horizontal band shows the allowed function values, from 1.81 to 2.19.", expressions: [
            { id: "stage-function", latex: "y=x^2+1", color: "#244A73", lineWidth: 3 },
            { id: "stage-center", latex: "(1,2)", color: "#E08A45", pointSize: 8, showLabel: true, label: "(1, 2)", labelPlacement: "above" },
            { id: "stage-epsilon-band", latex: "1.81\\le y\\le 2.19", color: "#60A5A5", lineOpacity: 0.18, fillOpacity: 0.18 }
        ] },

        // Steps 17–28: simplify and isolate x squared
        { role: "student", text: "Can we simplify the expression inside the absolute value to x² − 1?" },
        { role: "teacher", text: "Exactly!", math: "|x^2 - 1| < 0.19" },
        { role: "teacher", text: "An absolute value less than 0.19 means the expression is between −0.19 and 0.19." },
        { role: "student", text: "So we need to put those two boundary values on either side of x² − 1?" },
        { role: "teacher", text: "That’s right. Let’s write the compound inequality." },
        { role: "fill", prompt: "Complete the inequality. Choose the correct signs and enter the two boundary values.", middleText: "x² − 1", leftPlaceholder: "Left value", rightPlaceholder: "Right value", leftSign: "<", rightSign: "<", leftAnswer: "-0.19", rightAnswer: "0.19" },
        { role: "student", text: "Now how can we get x² by itself in the middle?" },
        { role: "teacher", text: "We need to undo the subtraction of 1. Which operation should we use?" },
        { role: "question", prompt: "What operation should we apply to all three parts?", options: [
            { value: "A", label: "Add 1" },
            { value: "B", label: "Multiply by 1" }
        ], answer: "A", feedback: "Exactly! Adding 1 to all three parts cancels the −1 in the middle." },
        { role: "teacher", text: "Correct. Add 1 to the left side, the middle, and the right side." },
        { role: "fill", prompt: "Find the range of x² after adding 1 to all three parts.", middleText: "x²", leftPlaceholder: "Lower bound", rightPlaceholder: "Upper bound", leftSign: "<", rightSign: "<", leftAnswer: "0.81", rightAnswer: "1.19" },
        { role: "teacher", text: "Exactly. This tells us that x² must be greater than 0.81 and less than 1.19.", math: "0.81 < x^2 < 1.19" },
        { role: "student", text: "But we need a range for x, not x². How do we get x by itself?" },
        { role: "teacher", text: "We can take the square root. Since x is close to 1, we are working with positive x-values." },
        { role: "teacher", text: "Taking the square root of all three parts gives us:", math: "\\sqrt{0.81} < x < \\sqrt{1.19}" },
        { role: "singleFill", prompt: "Calculate the square root of 0.81.", placeholder: "Enter your answer", answer: "0.9", feedback: "Correct! √0.81 = 0.9." },
        { role: "student", text: "So the left endpoint is 0.9. What about the other side?" },
        { role: "teacher", text: "The square root of 1.19 is not a neat decimal, so we can use an approximation." },
        { role: "teacher", text: "Using a calculator, we get:", math: "\\sqrt{1.19} \\approx 1.09087" },
        { role: "teacher", text: "So our interval for x is:", math: "0.9 < x < \\sqrt{1.19}" },
        { role: "visual", title: "Visualize the x-interval", text: "The curve enters and leaves the ε-band at x = 0.9 and x ≈ 1.09087. These boundaries give the interval that keeps the function value within the allowed range.", expressions: [
            { id: "stage-function", latex: "y=x^2+1", color: "#244A73", lineWidth: 3 },
            { id: "stage-center", latex: "(1,2)", color: "#E08A45", pointSize: 8, showLabel: true, label: "(1, 2)", labelPlacement: "above" },
            { id: "stage-epsilon-band", latex: "1.81\\le y\\le 2.19", color: "#60A5A5", lineOpacity: 0.18, fillOpacity: 0.18 },
            { id: "stage-left-boundary", latex: "x=0.9", color: "#D97706", lineStyle: "DASHED", lineWidth: 2 },
            { id: "stage-right-boundary", latex: "x=1.09087", color: "#D97706", lineStyle: "DASHED", lineWidth: 2 }
        ] },
        { role: "teacher", text: "Now we need to find how far each endpoint is from the centre, x = 1." },
        { role: "teacher", text: "Let’s calculate the distance from the centre to the left endpoint first." },
        { role: "pairFill", prompt: "Calculate the distance from the centre x = 1 to the left endpoint.", leftPlaceholder: "First number", rightPlaceholder: "Second number", leftAnswer: "1", rightAnswer: "0.9", feedback: "Correct setup! Now subtract 0.9 from 1." },
        { role: "teacher", text: "The left-hand distance is:", math: "1 - 0.9 = 0.1" },
        { role: "teacher", text: "Now let’s calculate the distance from the centre x = 1 to the right endpoint. Remember the right endpoint is the value of √1.19.", math: "\\sqrt{1.19} \\approx 1.09087" },
        { role: "pairFill", prompt: "Calculate the distance from the centre x = 1 to the right endpoint.", leftPlaceholder: "First number", rightPlaceholder: "Second number", leftAnswer: "1.09087", rightAnswer: "1", feedback: "Correct setup! Now subtract 1 from the right endpoint." },
        { role: "teacher", text: "Using the approximation for the right endpoint, the right-hand distance is:", math: "1.09087 - 1 = 0.09087" },
        { role: "student", text: "The two distances are different. Which one should we use for δ?" },
        { role: "question", prompt: "To keep x inside the interval on both sides of 1, which distance determines the largest δ?", options: [
            { value: "A", label: "The larger distance, 0.1" },
            { value: "B", label: "The smaller distance, 0.09087" }
        ], answer: "B", feedback: "Exactly. δ must fit on both sides, so we use the smaller distance." },
        { role: "teacher", text: "That’s right. δ must not go beyond either endpoint, so we choose the smaller distance." },
        { role: "teacher", text: "Therefore, the largest δ for this interval is:", math: "\\delta_{\\max} = 0.09087" },
        { role: "visual", title: "Visualize the largest δ", text: "Compare both distances from x = 1. The left distance is 0.1 and the right distance is 0.09087. The smaller distance determines the largest δ.", expressions: [
            { id: "stage-function", latex: "y=x^2+1", color: "#244A73", lineWidth: 3 },
            { id: "stage-center", latex: "(1,2)", color: "#E08A45", pointSize: 8, showLabel: true, label: "(1, 2)", labelPlacement: "above" },
            { id: "stage-epsilon-band", latex: "1.81\\le y\\le 2.19", color: "#60A5A5", lineOpacity: 0.18, fillOpacity: 0.18 },
            { id: "stage-left-boundary", latex: "x=0.9", color: "#D97706", lineStyle: "DASHED", lineWidth: 2 },
            { id: "stage-right-boundary", latex: "x=1.09087", color: "#D97706", lineStyle: "DASHED", lineWidth: 2 },
            { id: "stage-center-line", latex: "x=1", color: "#E08A45", lineWidth: 2 },
            { id: "stage-left-endpoint", latex: "(0.9,1.81)", color: "#16A34A", pointSize: 8, showLabel: true, label: "(0.9, 1.81)", labelPlacement: "below" },
            { id: "stage-right-endpoint", latex: "(1.09087,2.19)", color: "#2563EB", pointSize: 8, showLabel: true, label: "(1.09087, 2.19)", labelPlacement: "above" },
            { id: "stage-left-distance", latex: "y=2.35\\{0.9\\le x\\le 1\\}", color: "#16A34A", lineWidth: 4 },
            { id: "stage-right-distance", latex: "y=2.55\\{1\\le x\\le 1.09087\\}", color: "#2563EB", lineWidth: 4 },
            { id: "stage-left-start", latex: "(0.9,2.35)", color: "#16A34A", pointSize: 5 },
            { id: "stage-left-end", latex: "(1,2.35)", color: "#16A34A", pointSize: 5 },
            { id: "stage-right-start", latex: "(1,2.55)", color: "#2563EB", pointSize: 5 },
            { id: "stage-right-end", latex: "(1.09087,2.55)", color: "#2563EB", pointSize: 5 },
            { id: "stage-left-label", latex: "(0.95,2.35)", color: "#16A34A", showLabel: true, label: "0.1", pointOpacity: 0.01, labelSize: "1.5", labelOrientation: "above" },
            { id: "stage-right-label", latex: "(1.045435,2.55)", color: "#2563EB", showLabel: true, label: "0.09087", pointOpacity: 0.01, labelSize: "1.5", labelOrientation: "above" }
        ], final: true }
    ];

    let currentStep = 0;
    let waitingForAnswer = false;
    let part5Complete = false;

    function scrollToLatest() {
        requestAnimationFrame(() => {
            chat.scrollTop = chat.scrollHeight;
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
        });
    }

    function addDialogue(step) {
        const row = document.createElement("div");
        row.className = `guided-chat-row ${step.role}`;

        const avatar = document.createElement("div");
        avatar.className = "guided-chat-avatar";
        avatar.textContent = step.role === "teacher" ? "T" : "S";
        avatar.setAttribute("aria-hidden", "true");

        const bubble = document.createElement("div");
        bubble.className = "guided-chat-bubble";

        const name = document.createElement("span");
        name.className = "guided-chat-name";
        name.textContent = step.role === "teacher" ? "Teacher" : "Student";

        const text = document.createElement("p");
        text.className = "guided-chat-text";
        text.textContent = step.text;
        bubble.append(name, text);

        if (step.math) {
            const equation = document.createElement("div");
            equation.className = "guided-chat-math";
            equation.textContent = `\\(${step.math}\\)`;
            bubble.appendChild(equation);
        }

        row.append(avatar, bubble);
        chat.appendChild(row);
        if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([bubble]);
        scrollToLatest();
    }

    function showCorrectAnswer(card, feedback, check, message) {
        feedback.hidden = false;
        feedback.className = "guided-feedback correct";
        feedback.textContent = message || "That’s correct!";
        card.querySelectorAll("input, select").forEach(control => control.disabled = true);
        check.hidden = true;
        waitingForAnswer = false;
        nextButton.hidden = false;
        if (keyHint) keyHint.hidden = false;
        nextButton.textContent = "Next";
        scrollToLatest();
    }

    function showVisualCard(visualCard, expressions) {
        const toggle = visualCard.querySelector(".guided-visual-toggle");
        visualCard.appendChild(desmosDock);
        desmosDock.hidden = false;
        if (!guidedDesmos && window.Desmos && desmosElement) {
            guidedDesmos = Desmos.GraphingCalculator(desmosElement, {
                expressions: false,
                expressionsTopbar: false,
                keypad: false,
                settingsMenu: false,
                zoomButtons: true,
                showResetButtonOnGraphpaper: true,
                projectorMode: true,
                lockViewport: false,
                expressionsCollapsed: true,
                pointsOfInterest: false,
                trace: false,
                fontSize: 16
            });
        }
        if (guidedDesmos) {
            guidedDesmos.setBlank();
            guidedDesmos.setExpressions(expressions || []);
            requestAnimationFrame(() => {
                guidedDesmos.resize();
                // Apply the intended viewing window after the calculator has
                // been mounted at its final card size.
                guidedDesmos.setMathBounds({
                    left: 0.65,
                    right: 1.35,
                    bottom: 1.5,
                    top: 2.8
                });
                guidedDesmos.setGraphSettings({
                    xAxisStep: 0.1,
                    yAxisStep: 1
                });
            });
        }
        if (toggle) {
            toggle.textContent = "v";
            toggle.setAttribute("aria-label", "Collapse visualization");
            toggle.setAttribute("aria-expanded", "true");
        }
        activeVisualCard = visualCard;
        activeVisualExpressions = expressions || [];
    }

    function addVisualStep(step) {
        const intro = document.createElement("div");
        intro.className = "guided-chat-row teacher";
        const avatar = document.createElement("div");
        avatar.className = "guided-chat-avatar";
        avatar.textContent = "T";
        avatar.setAttribute("aria-hidden", "true");
        const bubble = document.createElement("div");
        bubble.className = "guided-chat-bubble";
        const name = document.createElement("span");
        name.className = "guided-chat-name";
        name.textContent = "Teacher";
        const message = document.createElement("p");
        message.textContent = step.text;
        bubble.append(name, message);
        intro.append(avatar, bubble);
        chat.appendChild(intro);

        const visualCard = document.createElement("section");
        visualCard.className = "guided-visual-card";
        const heading = document.createElement("h3");
        heading.textContent = step.title;
        const toggle = document.createElement("div");
        toggle.className = "guided-visual-toggle";
        toggle.setAttribute("role", "button");
        toggle.setAttribute("tabindex", "0");
        toggle.setAttribute("aria-label", "Collapse visualization");
        toggle.setAttribute("aria-expanded", "true");
        toggle.textContent = "v";
        const toggleVisualization = () => {
            if (desmosDock.parentElement === visualCard && !desmosDock.hidden) {
                desmosDock.hidden = true;
                toggle.textContent = ">";
                toggle.setAttribute("aria-label", "Reopen visualization");
                toggle.setAttribute("aria-expanded", "false");
                return;
            }
            showVisualCard(visualCard, step.expressions);
        };
        toggle.addEventListener("click", toggleVisualization);
        toggle.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleVisualization();
            }
        });
        const visualHeader = document.createElement("div");
        visualHeader.className = "guided-visual-header";
        visualHeader.append(heading, toggle);
        visualCard.appendChild(visualHeader);
        chat.appendChild(visualCard);
        showVisualCard(visualCard, step.expressions);
        scrollToLatest();
    }

    function addQuestion(step) {
        const card = document.createElement("div");
        card.className = "guided-chat-question";
        const heading = document.createElement("h2");
        heading.textContent = "Quick check";
        const prompt = document.createElement("p");
        prompt.textContent = step.prompt;
        card.append(heading, prompt);

        const questionName = `guidedQ${currentStep + 1}`;
        step.options.forEach(option => {
            const label = document.createElement("label");
            label.className = "guided-option";
            const input = document.createElement("input");
            input.type = "radio";
            input.name = questionName;
            input.value = option.value;
            label.append(input, document.createTextNode(` ${option.value}. ${option.label}`));
            card.appendChild(label);
        });

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check answer";
        check.addEventListener("click", () => {
            const selected = card.querySelector(`input[name="${questionName}"]:checked`);
            if (!selected) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Choose an answer first.";
                return;
            }
            if (selected.value !== step.answer) {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = step.hint || "Not quite. Review the idea and try again.";
                return;
            }
            showCorrectAnswer(card, feedback, check, step.feedback);
        });
        card.append(feedback, check);
        chat.appendChild(card);
        card.scrollIntoView({ behavior: "smooth", block: "end" });
        nextButton.hidden = true;
        if (keyHint) keyHint.hidden = true;
        waitingForAnswer = true;
        scrollToLatest();
    }

    function addSingleFillQuestion(step) {
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-single-fill-question";
        const heading = document.createElement("h2");
        heading.textContent = "Quick calculation";
        const prompt = document.createElement("p");
        prompt.textContent = step.prompt;

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.placeholder = step.placeholder || "Enter your answer";
        input.setAttribute("aria-label", step.placeholder || "Enter your answer");

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check answer";
        check.addEventListener("click", () => {
            const value = input.value.trim().replace(/−/g, "-");
            if (value === step.answer) {
                showCorrectAnswer(card, feedback, check, step.feedback || "That’s correct!");
            } else {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Not quite. Check your calculation and try again.";
            }
        });

        card.append(heading, prompt, input, feedback, check);
        chat.appendChild(card);
        nextButton.hidden = true;
        if (keyHint) keyHint.hidden = true;
        waitingForAnswer = true;
        scrollToLatest();
    }

    function addPairFillQuestion(step) {
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-pair-fill-question";
        const heading = document.createElement("h2");
        heading.textContent = "Quick calculation";
        const prompt = document.createElement("p");
        prompt.textContent = step.prompt;

        const equation = document.createElement("div");
        equation.className = "guided-fill-equation guided-pair-equation";
        const leftInput = document.createElement("input");
        leftInput.type = "text";
        leftInput.inputMode = "decimal";
        leftInput.placeholder = step.leftPlaceholder;
        leftInput.setAttribute("aria-label", step.leftPlaceholder);
        const minus = document.createElement("span");
        minus.textContent = "−";
        const rightInput = document.createElement("input");
        rightInput.type = "text";
        rightInput.inputMode = "decimal";
        rightInput.placeholder = step.rightPlaceholder;
        rightInput.setAttribute("aria-label", step.rightPlaceholder);
        equation.append(leftInput, minus, rightInput);

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check answer";
        check.addEventListener("click", () => {
            const normalize = value => value.trim().replace(/−/g, "-");
            if (normalize(leftInput.value) === step.leftAnswer && normalize(rightInput.value) === step.rightAnswer) {
                showCorrectAnswer(card, feedback, check, step.feedback || "That’s correct!");
            } else {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Not quite. Check the two values and their order, then try again.";
            }
        });

        card.append(heading, prompt, equation, feedback, check);
        chat.appendChild(card);
        nextButton.hidden = true;
        if (keyHint) keyHint.hidden = true;
        waitingForAnswer = true;
        scrollToLatest();
    }

    function addFillQuestion(step) {
        const card = document.createElement("div");
        card.className = "guided-chat-question guided-fill-question";
        const heading = document.createElement("h2");
        heading.textContent = "Fill in the blanks";
        const prompt = document.createElement("p");
        prompt.textContent = step.prompt;

        const equation = document.createElement("div");
        equation.className = "guided-fill-equation";

        const leftInput = document.createElement("input");
        leftInput.type = "text";
        leftInput.inputMode = "decimal";
        leftInput.placeholder = step.leftPlaceholder;
        leftInput.setAttribute("aria-label", step.leftPlaceholder);

        const leftSign = document.createElement("select");
        leftSign.setAttribute("aria-label", "First inequality sign");
        ["<", ">"].forEach(sign => {
            const option = document.createElement("option");
            option.value = sign;
            option.textContent = sign;
            leftSign.appendChild(option);
        });
        leftSign.value = step.leftSign;

        const middle = document.createElement("span");
        middle.textContent = step.middleText;

        const rightSign = document.createElement("select");
        rightSign.setAttribute("aria-label", "Second inequality sign");
        ["<", ">"].forEach(sign => {
            const option = document.createElement("option");
            option.value = sign;
            option.textContent = sign;
            rightSign.appendChild(option);
        });
        rightSign.value = step.rightSign;

        const rightInput = document.createElement("input");
        rightInput.type = "text";
        rightInput.inputMode = "decimal";
        rightInput.placeholder = step.rightPlaceholder;
        rightInput.setAttribute("aria-label", step.rightPlaceholder);

        equation.append(leftInput, leftSign, middle, rightSign, rightInput);

        const feedback = document.createElement("p");
        feedback.className = "guided-feedback";
        feedback.hidden = true;
        const check = document.createElement("button");
        check.type = "button";
        check.textContent = "Check answer";
        check.addEventListener("click", () => {
            const normalize = value => value.trim().replace(/−/g, "-");
            const leftCorrect = normalize(leftInput.value) === step.leftAnswer;
            const rightCorrect = normalize(rightInput.value) === step.rightAnswer;
            const signsCorrect = leftSign.value === step.leftSign && rightSign.value === step.rightSign;

            if (leftCorrect && rightCorrect && signsCorrect) {
                showCorrectAnswer(card, feedback, check, step.feedback || "That’s correct!");
            } else {
                feedback.hidden = false;
                feedback.className = "guided-feedback incorrect";
                feedback.textContent = "Not quite. Check the boundary values and make sure both inequality signs point in the correct direction.";
            }
        });

        card.append(heading, prompt, equation, feedback, check);
        chat.appendChild(card);
        nextButton.hidden = true;
        if (keyHint) keyHint.hidden = true;
        waitingForAnswer = true;
        scrollToLatest();
    }

    function renderNextStep() {
        if (currentStep >= steps.length) return;
        const step = steps[currentStep];
        stepCount.textContent = `Step ${currentStep + 1} of ${steps.length}`;
        progressFill.style.width = `${((currentStep + 1) / steps.length) * 100}%`;

        if (step.role === "question") addQuestion(step);
        else if (step.role === "fill") addFillQuestion(step);
        else if (step.role === "singleFill") addSingleFillQuestion(step);
        else if (step.role === "pairFill") addPairFillQuestion(step);
        else if (step.role === "visual") addVisualStep(step);
        else addDialogue(step);

        currentStep += 1;
        if (step.final) {
            part5Complete = true;
            if (keyHint) keyHint.textContent = "Tip: Press Next to continue to the next step.";
            nextButton.hidden = false;
            nextButton.textContent = "Next Part";
            const done = document.createElement("p");
            done.className = "guided-finish-note";
            done.textContent = "Great work! You have completed Guided Solving. In the next part, you’ll move on to a real ε–δ proof using the formal definition to prove the limit of a linear function. Select Next Part to continue.";
            chat.appendChild(done);
            scrollToLatest();
        } else if (!waitingForAnswer) {
            nextButton.textContent = "Next";
        }
    }

    nextButton.addEventListener("click", () => {
        if (section.hidden || waitingForAnswer) return;
        if (activeVisualCard && desmosDock.parentElement === activeVisualCard) {
            desmosDock.hidden = true;
            const toggle = activeVisualCard.querySelector(".guided-visual-toggle");
            if (toggle) {
                toggle.textContent = ">";
                toggle.setAttribute("aria-label", "Reopen visualization");
                toggle.setAttribute("aria-expanded", "false");
            }
        }
        if (part5Complete) {
            section.hidden = true;
            document.dispatchEvent(new CustomEvent("part6requested"));
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        renderNextStep();
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Enter" || section.hidden || event.repeat || part5Complete) return;

        if (waitingForAnswer) {
            // Let a focused button keep its native Enter behavior.
            if (event.target instanceof HTMLButtonElement) return;

            const check = chat.querySelector(".guided-chat-question button:not([hidden])");
            if (check) {
                event.preventDefault();
                check.click();
            }
            return;
        }

        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
        event.preventDefault();
        nextButton.click();
    });

    chat.innerHTML = "";
    currentStep = 0;
    stepCount.textContent = `Ready to begin · ${steps.length} steps`;
    progressFill.style.width = "0%";
})();
