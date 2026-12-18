const committeeData = {
    women: {
        council: "UN WOMEN",
        language: "English",
        value: "UN WOMEN — English",
        topic: "Beyond Tradition: Addressing the Institutionalization of Gender Inequality Through Patriarchal Structures and Discriminatory Cultural Norms.",
        brief: "Delegates will challenge the institutional roots of gender inequality, moving beyond individual outcomes to examine laws, customs, power structures and cultural norms that keep discrimination in place. The committee rewards precise policy design, coalition-building and culturally aware diplomacy."
    },
    unsc: {
        council: "UNSC",
        language: "English",
        value: "UNSC — English",
        topic: "The Hormuz Flashpoint: Iran, Israel and the Threat of a Wider Middle Eastern War.",
        brief: "This Security Council simulation places delegates inside a rapidly escalating regional crisis. Success will require strategic restraint, crisis communication, credible resolutions and an understanding of how localized confrontation can reshape wider Middle Eastern security."
    },
    unicef: {
        council: "UNICEF",
        language: "French",
        value: "UNICEF — French",
        topic: "Génération sacrifiée : protéger les enfants face aux conflits armés, aux déplacements forcés et aux crises humanitaires.",
        brief: "Delegates will defend the rights and futures of children caught in armed conflict, forced displacement and humanitarian emergencies. Expect a human-centered committee focused on protection, access, accountability and durable responses for young people in crisis."
    },
    who: {
        council: "WHO",
        language: "French",
        value: "WHO — French",
        topic: "Survivre sous les bombes : l’effondrement des systèmes de santé à Gaza, au Soudan et dans les zones de conflit.",
        brief: "This World Health Organization committee examines the collapse of healthcare under bombardment and prolonged conflict. Delegates will weigh medical neutrality, humanitarian access, health infrastructure and international coordination while centers of care remain under extreme pressure."
    },
    mps: {
        council: "MPS",
        language: "Darija",
        value: "MPS — Darija",
        topic: "The 2030 World Cup: Should Public Money Finance Morocco’s Global Ambitions While Essential Public Services Remain Under Pressure?",
        brief: "Examining public spending, infrastructure priorities and government accountability. Delegates will debate the promise and pressure of Morocco’s global moment, asking how national ambition can coexist with education, health, housing and essential public services."
    }
};

const body = document.body;
const header = document.querySelector("[data-header]");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.getElementById("navLinks");
const form = document.getElementById("delegateForm");
const formFields = document.getElementById("formFields");
const successPanel = document.getElementById("successPanel");
const successSummary = document.getElementById("successSummary");
const messagePreview = document.getElementById("messagePreview");
const whatsappLink = document.getElementById("whatsappLink");
const editApplication = document.getElementById("editApplication");
const experienceWrap = document.getElementById("experienceWrap");
const experienceDetails = document.getElementById("experienceDetails");
const committeeSelect = document.getElementById("committee");
const modal = document.getElementById("committeeModal");
const modalCouncil = document.getElementById("modalCouncil");
const modalTitle = document.getElementById("modalTitle");
const modalTopic = document.getElementById("modalTopic");
const modalLanguage = document.getElementById("modalLanguage");
const modalBrief = document.getElementById("modalBrief");
const modalApply = document.getElementById("modalApply");
const backToTop = document.querySelector(".back-to-top");
let activeCommitteeKey = null;
let lastFocusedElement = null;

function setHeaderState() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    backToTop.hidden = window.scrollY < 650;
}

function closeMenu() {
    body.classList.remove("nav-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
}

menuButton.addEventListener("click", () => {
    const willOpen = !body.classList.contains("nav-open");
    body.classList.toggle("nav-open", willOpen);
    menuButton.setAttribute("aria-expanded", String(willOpen));
    menuButton.setAttribute("aria-label", willOpen ? "Close navigation menu" : "Open navigation menu");
});

navLinks.addEventListener("click", (event) => {
    if (event.target.matches("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeMenu();
        if (!modal.hidden) closeModal();
    }
});

document.addEventListener("click", (event) => {
    if (body.classList.contains("nav-open") && !event.target.closest(".site-header")) {
        closeMenu();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth >= 820) closeMenu();
});

window.addEventListener("scroll", setHeaderState, { passive: true });
setHeaderState();

backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
    revealObserver.observe(element);
});

function selectedExperience() {
    const checked = form.querySelector('input[name="previousExperience"]:checked');
    return checked ? checked.value : "";
}

function updateExperienceField() {
    const isYes = selectedExperience() === "Yes";
    experienceWrap.hidden = !isYes;
    experienceDetails.required = isYes;
    if (!isYes) {
        clearFieldError("experienceDetails");
    }
}

form.querySelectorAll('input[name="previousExperience"]').forEach((radio) => {
    radio.addEventListener("change", updateExperienceField);
});
updateExperienceField();

function setFieldError(name, message) {
    const error = form.querySelector(`[data-error-for="${name}"]`);
    const field = name === "previousExperience"
        ? form.querySelector(".choice-field")
        : form.querySelector(`[name="${name}"]`)?.closest(".field");

    if (error) error.textContent = message;
    if (field) field.classList.toggle("has-error", Boolean(message));

    const control = form.elements[name];
    if (control && "setAttribute" in control) {
        control.setAttribute("aria-invalid", message ? "true" : "false");
    }
}

function clearFieldError(name) {
    setFieldError(name, "");
}

function clearAllErrors() {
    ["fullName", "age", "email", "phone", "city", "school", "previousExperience", "experienceDetails", "committee"].forEach(clearFieldError);
}

function normalizeWhitespace(value) {
    return value.replace(/\s+/g, " ").trim();
}

function validateForm() {
    clearAllErrors();
    const errors = [];
    const fullName = normalizeWhitespace(form.elements.fullName.value);
    const age = form.elements.age.value.trim();
    const email = form.elements.email.value.trim();
    const phone = form.elements.phone.value.trim();
    const city = normalizeWhitespace(form.elements.city.value);
    const school = normalizeWhitespace(form.elements.school.value);
    const experience = selectedExperience();
    const details = normalizeWhitespace(form.elements.experienceDetails.value);
    const committee = form.elements.committee.value;

    if (fullName.length < 3) {
        errors.push("fullName");
        setFieldError("fullName", "Please enter your full name.");
    }

    const ageNumber = Number(age);
    if (!age || !Number.isInteger(ageNumber) || ageNumber < 1 || ageNumber > 99) {
        errors.push("age");
        setFieldError("age", "Enter a valid age from 1 to 99.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        errors.push("email");
        setFieldError("email", "Enter a valid email address.");
    }

    if (!/^\+?[0-9\s().-]{7,20}$/.test(phone)) {
        errors.push("phone");
        setFieldError("phone", "Enter a valid phone number.");
    }

    if (city.length < 2) {
        errors.push("city");
        setFieldError("city", "Enter your city of residence.");
    }

    if (school.length < 2) {
        errors.push("school");
        setFieldError("school", "Enter your school or university.");
    }

    if (!experience) {
        errors.push("previousExperience");
        setFieldError("previousExperience", "Select whether you have previous MUN experience.");
    }

    if (experience === "Yes" && details.length < 10) {
        errors.push("experienceDetails");
        setFieldError("experienceDetails", "Please provide a few details about your experience.");
    }

    if (!committee) {
        errors.push("committee");
        setFieldError("committee", "Choose your preferred committee.");
    }

    if (errors.length) {
        const firstErrorName = errors[0];
        const firstControl = firstErrorName === "previousExperience"
            ? form.querySelector('input[name="previousExperience"]')
            : form.elements[firstErrorName];
        firstControl?.focus({ preventScroll: false });
        return null;
    }

    return {
        fullName,
        age: String(ageNumber),
        email,
        phone,
        city,
        school,
        experience,
        details,
        committee
    };
}

function buildApplicationMessage(data) {
    return [
        "NEW GEN-D MUN DELEGATE APPLICATION",
        "",
        `Full Name: ${data.fullName}`,
        `Age: ${data.age}`,
        `Email: ${data.email}`,
        `Phone Number: ${data.phone}`,
        `City of Residence: ${data.city}`,
        `School / University: ${data.school}`,
        `Previous MUN Experience: ${data.experience}`,
        data.experience === "Yes" ? `Experience Details: ${data.details}` : "Experience Details: Not applicable",
        `Preferred Committee: ${data.committee}`,
        "",
        "Submitted through the official GEN-D MUN website."
    ].join("\n");
}

function addSummaryItem(label, value) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    successSummary.append(row);
}

function showSuccess(data, message) {
    successSummary.replaceChildren();
    addSummaryItem("Full Name", data.fullName);
    addSummaryItem("Age", data.age);
    addSummaryItem("Email", data.email);
    addSummaryItem("Phone", data.phone);
    addSummaryItem("City", data.city);
    addSummaryItem("School", data.school);
    addSummaryItem("MUN Experience", data.experience);
    if (data.experience === "Yes") addSummaryItem("Experience", data.details);
    addSummaryItem("Committee", data.committee);

    messagePreview.textContent = message;
    const encodedMessage = encodeURIComponent(message);
    whatsappLink.href = `https://wa.me/212614751829?text=${encodedMessage}`;

    formFields.hidden = true;
    successPanel.hidden = false;
    successPanel.focus({ preventScroll: true });
    successPanel.scrollIntoView({ behavior: "smooth", block: "start" });

    const openedWindow = window.open(whatsappLink.href, "_blank", "noopener");
    if (!openedWindow) {
        whatsappLink.focus({ preventScroll: true });
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = validateForm();
    if (!data) return;
    const message = buildApplicationMessage(data);
    showSuccess(data, message);
});

editApplication.addEventListener("click", () => {
    successPanel.hidden = true;
    formFields.hidden = false;
    form.elements.fullName.focus({ preventScroll: true });
    form.scrollIntoView({ behavior: "smooth", block: "start" });
});

["fullName", "age", "email", "phone", "city", "school", "committee"].forEach((name) => {
    form.elements[name].addEventListener("input", () => clearFieldError(name));
    form.elements[name].addEventListener("change", () => clearFieldError(name));
});

form.querySelectorAll('input[name="previousExperience"]').forEach((radio) => {
    radio.addEventListener("change", () => clearFieldError("previousExperience"));
});
experienceDetails.addEventListener("input", () => clearFieldError("experienceDetails"));

function openModal(key) {
    const data = committeeData[key];
    if (!data) return;
    activeCommitteeKey = key;
    lastFocusedElement = document.activeElement;

    modalCouncil.textContent = data.council;
    modalTitle.textContent = data.council;
    modalTopic.textContent = data.topic;
    modalLanguage.textContent = data.language;
    modalBrief.textContent = data.brief;

    modal.hidden = false;
    body.classList.add("modal-open");
    requestAnimationFrame(() => {
        modal.classList.add("is-open");
        modal.querySelector(".modal-close").focus();
    });
}

function closeModal() {
    modal.classList.remove("is-open");
    body.classList.remove("modal-open");
    window.setTimeout(() => {
        modal.hidden = true;
        lastFocusedElement?.focus?.({ preventScroll: true });
    }, 180);
}

document.querySelectorAll("[data-open-committee]").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.openCommittee));
});

modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-close-modal]")) {
        closeModal();
    }
});

modal.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || modal.hidden) return;
    const focusable = [...modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((element) => !element.disabled && element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
});

modalApply.addEventListener("click", () => {
    if (!activeCommitteeKey) return;
    committeeSelect.value = committeeData[activeCommitteeKey].value;
    clearFieldError("committee");
    closeModal();

    window.setTimeout(() => {
        document.getElementById("apply").scrollIntoView({ behavior: "smooth", block: "start" });
        committeeSelect.focus({ preventScroll: true });
    }, 190);
});