
// ==========================================
// 1. Supabase Configuration
// ==========================================

const SUPABASE_URL = "https://luszltrmixlmjhjrhpuj.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_7iIfy7sgvpXoD9qcRBVyHQ_NzZk-C8w";

const API_BASE_URL = `${SUPABASE_URL}/functions/v1`;

// ==========================================
// 2. Get HTML Elements
// ==========================================

const startForm = document.getElementById("startForm");
const researchIDInput = document.getElementById("ResearchID");
const errorMessage = document.getElementById("errorMessage");
const proceedButton = document.getElementById("ProceedButton");

// ==========================================
// 3. API Request Function
// ==========================================

async function callAPI(endpoint, sessionToken = null, body = null) {
    const headers = {
        "Content-Type": "application/json",
        "apikey": SUPABASE_ANON_KEY,
        "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
    };

    // Add Session Token when the API requires authentication
    if (sessionToken) {
        headers["x-session-token"] = sessionToken;
    }

    const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: "POST",
        headers: headers,
        body: body ? JSON.stringify(body) : undefined
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
    }

    return data;
}


// ==========================================
// 4. Handle Form Submission
// ==========================================

startForm.addEventListener("submit", async function (event) {
    console.log(123);
    event.preventDefault();
    errorMessage.textContent = "";

    const researchID = researchIDInput.value.trim().toUpperCase();

    // Check Research ID format
    if (!/^[A-Z][0-9]{3}$/.test(researchID)) {
        errorMessage.textContent =
            "Please enter a valid Research ID.";
        return;
    }

    // Prevent multiple submissions
    proceedButton.disabled = true;
    proceedButton.textContent = "Verifying...";

    try {

        // Step 1: Validate Research ID and create Session
        const loginData = await callAPI(
            "validate-posttest-id",
            null,
            { research_id: researchID }
        );

        const sessionToken = loginData.sessionToken;

        if (!loginData.success || !sessionToken) {
            throw new Error("Unable to verify your Research ID.");
        }

        // Save Session Token for later API requests
        sessionStorage.setItem("posttest_session_token", sessionToken);


        // Step 2: Verify Session
        await callAPI(
            "verify-posttest-session",
            sessionToken
        );


        // Step 3: Check current Post-test status
        const posttestData = await callAPI(
            "get-posttest-status",
            sessionToken
        );


        console.log(posttestData);
        // Step 4: Check participant information
        if (!posttestData.success || !posttestData.participant) {
            throw new Error("Unable to load your Post-test information.");
        }

        const group = posttestData.participant.group;


        // Step 5: Check whether an Attempt already exists
        if (posttestData.has_attempt) {

            const status = posttestData.attempt.status;

            if (status === "submitted") {
                window.location.href = "final.html";

            } else if (status === "testing") {
                window.location.href = "test.html";

            } else if (status === "break") {
                window.location.href = "break.html";

            } else if (status === "learning") {
                window.location.href = "learning.html";

            } else if (status === "preparing") {

                if (group === "A") {
                    window.location.href = "preparation-a.html";
                } else {
                    window.location.href = "preparation-b.html";
                }

            } else {
                throw new Error("Unknown Post-test status.");
            }

        } else {

            // No Attempt exists yet
            if (group === "A") {
                window.location.href = "preparation-a.html";

            } else if (group === "B") {
                window.location.href = "preparation-b.html";

            } else {
                throw new Error("Invalid participant group.");
            }
        }

    } catch (error) {

        console.error("Post-test Error:", error);

        errorMessage.textContent =
            error.message || "Something went wrong. Please try again.";

        proceedButton.disabled = false;
        proceedButton.textContent = "Continue →";
    }

});
