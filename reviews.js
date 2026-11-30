
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://xwpcxfxamklxdszwopaz.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9llUIeBbDWjCyfk2Q6sLfg_R7PupPVg";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

const form = document.getElementById("review-form");
const authorInput = document.getElementById("review-author");
const commentInput = document.getElementById("review-comment");
const consentInput = document.getElementById("review-consent");
const submitButton = document.getElementById("review-submit");
const feedback = document.getElementById("review-feedback");
const reviewsList = document.getElementById("reviews-list");
const reviewsCount = document.getElementById("reviews-count");

function setFeedback(message, isError = false) {
    feedback.textContent = message;
    feedback.classList.toggle("is-error", isError);
}

function formatDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("it-IT", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
}

function createReviewCard(review) {
    const article = document.createElement("article");
    article.className = "review-card";

    const top = document.createElement("div");
    top.className = "review-card-top";

    const author = document.createElement("span");
    author.className = "review-author";
    author.textContent = review.author;

    const date = document.createElement("time");
    date.className = "review-date";
    date.dateTime = review.created_at;
    date.textContent = formatDate(review.created_at);

    top.append(author, date);

    const stars = document.createElement("div");
    stars.className = "review-card-stars";
    stars.textContent =
        "★".repeat(review.rating) +
        "☆".repeat(5 - review.rating);

    const comment = document.createElement("p");
    comment.className = "review-card-comment";
    comment.textContent = review.comment;

    article.append(top, stars, comment);

    return article;
}

async function loadReviews() {
    reviewsList.replaceChildren();

    const loading = document.createElement("p");
    loading.className = "reviews-loading";
    loading.textContent = "Caricamento delle recensioni...";
    reviewsList.append(loading);

    const { data, error } = await supabase
        .from("reviews")
        .select("id, author, rating, comment, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        reviewsList.replaceChildren();

        const message = document.createElement("p");
        message.className = "reviews-error";
        message.textContent =
            "Non è stato possibile caricare le recensioni.";

        reviewsList.append(message);
        console.error(error);
        return;
    }

    reviewsCount.textContent =
        `${data.length} ${data.length === 1 ? "recensione" : "recensioni"}`;

    reviewsList.replaceChildren();

    if (data.length === 0) {
        const empty = document.createElement("p");
        empty.className = "reviews-empty";
        empty.textContent =
            "Non ci sono ancora recensioni. Lascia la prima!";

        reviewsList.append(empty);
        return;
    }

    data.forEach(review => {
        reviewsList.append(createReviewCard(review));
    });
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    setFeedback("");

    const author = authorInput.value.trim();
    const comment = commentInput.value.trim();

    const selectedRating =
        form.querySelector('input[name="rating"]:checked');

    const rating = selectedRating
        ? Number(selectedRating.value)
        : 0;

    if (author.length < 2 || author.length > 50) {
        setFeedback("Il nome deve contenere da 2 a 50 caratteri.", true);
        return;
    }

    if (comment.length < 10 || comment.length > 1000) {
        setFeedback("La recensione deve contenere da 10 a 1000 caratteri.", true);
        return;
    }

    if (!rating || rating < 1 || rating > 5) {
        setFeedback("Seleziona una valutazione da 1 a 5 stelle.", true);
        return;
    }

    if (!consentInput.checked) {
        setFeedback("Devi dare il consenso alla pubblicazione.", true);
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "PUBBLICAZIONE IN CORSO...";

    const { error } = await supabase
        .from("reviews")
        .insert([{
            author: author,
            rating: rating,
            comment: comment,
            consent: true
        }]);

    if (error) {
        console.error("Errore Supabase:", error);
        setFeedback(
            "Errore durante la pubblicazione. Riprova tra poco.",
            true
        );
    } else {
        form.reset();

        setFeedback("Grazie! La tua recensione è stata pubblicata.");

        await loadReviews();
    }

    submitButton.disabled = false;
    submitButton.textContent = "PUBBLICA RECENSIONE";
});

// Carica le recensioni tempo reale

const reviewsChannel = supabase
    .channel("recensioni-in-tempo-reale")
    .on(
        "postgres_changes",
        {
            event: "INSERT",
            schema: "public",
            table: "reviews"
        },
        (payload) => {
            console.log("Nuova recensione ricevuta:", payload.new);
            loadReviews();
        }
    )
    .subscribe((status) => {
        console.log("Stato Realtime:", status);
    });

// Carica le recensioni iniziali
loadReviews();


