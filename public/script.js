const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function() {
        navLinks.classList.toggle("active");
    });

    // Close mobile menu after clicking a link
    document.querySelectorAll(".nav-links a").forEach(function(link) {
        link.addEventListener("click", function() {
            navLinks.classList.remove("active");
        });
    });
}

// Newsletter demo
const subscribeForm = document.getElementById("subscribeForm");
if (subscribeForm) {
    subscribeForm.addEventListener("submit", function(e) {
        e.preventDefault();
        alert("Thank you for subscribing!");
        this.reset();
    });
}

// HERO IMAGE SLIDESHOW
const slides = document.querySelectorAll(".slide");
let currentSlide = 0;

if (slides.length > 0) {
    setInterval(function() {
        slides[currentSlide].classList.remove("active");
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add("active");
    }, 6000);
}

// PROGRAMS VIEW MORE / VIEW LESS
const toggleProgramsBtn = document.getElementById("toggleProgramsBtn");
const extraProgramCards = document.querySelectorAll(".extra-program");

if (toggleProgramsBtn) {
    toggleProgramsBtn.addEventListener("click", function () {
        const isHidden = extraProgramCards.length > 0 && extraProgramCards[0].classList.contains("hidden");

        extraProgramCards.forEach(function(card) {
            card.classList.toggle("hidden");
        });

        if (isHidden) {
            toggleProgramsBtn.textContent = "View Less";
        } else {
            toggleProgramsBtn.textContent = "View More";
            document.getElementById("programs").scrollIntoView({ behavior: "smooth" });
        }
    });
}

// NEWS VIEW MORE / VIEW LESS
const toggleNewsBtn = document.getElementById("toggleNewsBtn");
const extraNewsCards = document.querySelectorAll(".extra-news");

if (toggleNewsBtn) {
    toggleNewsBtn.addEventListener("click", function () {
        const isHidden = extraNewsCards.length > 0 && extraNewsCards[0].classList.contains("hidden");

        extraNewsCards.forEach(function(card) {
            card.classList.toggle("hidden");
        });

        if (isHidden) {
            toggleNewsBtn.textContent = "View Less";
        } else {
            toggleNewsBtn.textContent = "View More";
            document.getElementById("news").scrollIntoView({ behavior: "smooth" });
        }
    });
}

// GALLERY VIEW MORE / VIEW LESS
const toggleGalleryBtn = document.getElementById("toggleGalleryBtn");
const extraGalleryImages = document.querySelectorAll(".extra-gallery");

if (toggleGalleryBtn) {
    toggleGalleryBtn.addEventListener("click", function () {
        const isHidden = extraGalleryImages.length > 0 &&
            extraGalleryImages[0].classList.contains("hidden");

        extraGalleryImages.forEach(function(image) {
            image.classList.toggle("hidden");
        });

        if (isHidden) {
            toggleGalleryBtn.textContent = "View Less";
        } else {
            toggleGalleryBtn.textContent = "View More";
            document.getElementById("gallery").scrollIntoView({
                behavior: "smooth"
            });
        }
    });
}