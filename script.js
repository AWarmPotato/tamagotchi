//Value's
const FEED_VALUE = 20;
const PLAY_VALUE = 15;
const CRITICAL_LIMIT = 30;

const TICK_INTERVAL = 5000;
const YEAR_INCREASE_TIME = 30000;
const YEAR_COUNT = YEAR_INCREASE_TIME / TICK_INTERVAL;

const DIRT_VALUE = 10;
const DIRT_INCREASE_TIME = 20000;
const DIRT_COUNT = DIRT_INCREASE_TIME / TICK_INTERVAL;

const HUNGER_SICK = 10;
const DIRT_SICK = 80;
const HEALTH_TIME = 30000;
const HEALTH_PROTECTION_COUNT = HEALTH_TIME / TICK_INTERVAL;

const DIRT_LIMIT = 50;
const DIRT_HEALTH_DECLINE = 1;

const HUNGER_DECLINE = 2;
const HAPPINESS_DECLINE = 2;
const HEALTH_DECLINE = 3;

// info/state of the pet
const baseState = {    
    name: "",
    hunger: 100,
    happiness: 100,
    health: 100,
    age: 0,
    dirt: 0,
    tickCount: 0,
    tickCount2: 0,
    protectionTicks: 0,
    isDead: false,
    isSick: false,
};

let pet = { ...baseState };

//elements
const nameError = document.getElementById("name-error");
const deathScreen = document.getElementById("death-screen");

const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");

const startScreen = document.getElementById("start-screen");
const gameConsole = document.getElementById("console");

const petStatus = document.getElementById("pet-status");
const petSprite = document.getElementById("pet-sprite");

const petDiv = document.getElementById("pet-sprite");
const petAge = document.getElementById("pet-age");

const petPoop = document.getElementById("poop");
const sickIcon = document.getElementById("skull");

const cleanButton =  document.getElementById("clean-button");
const medicineButton = document.getElementById("medicine-button");

const playButton = document.getElementById("play-button");
const feedButton = document.getElementById("feed-button");

const hungerBar = document.getElementById("hunger-bar");
const hungerText = document.getElementById("hunger-text");

const happinessBar = document.getElementById("happiness-bar");
const happinessText = document.getElementById("happiness-text");

const healthBar = document.getElementById("health-bar");
const healthText = document.getElementById("health-text");

let gameTimer;

//decline every tick
function tick() {
    pet.hunger = clamp(pet.hunger - HUNGER_DECLINE);
    pet.happiness = clamp(pet.happiness - HAPPINESS_DECLINE);

    if (pet.hunger <= 0 || pet.happiness <= 0) {
        pet.health = clamp(pet.health - HEALTH_DECLINE);
    }

    pet.tickCount = pet.tickCount + 1;
    if (pet.tickCount >= YEAR_COUNT) {
        pet.age = pet.age + 1;
        pet.tickCount = 0;
    }

    pet.tickCount2 = pet.tickCount2 + 1;
    if (pet.tickCount2 >= DIRT_COUNT) {
        pet.dirt = clamp(pet.dirt + DIRT_VALUE);
        pet.tickCount2 = 0;
    }

    if (pet.dirt >= DIRT_LIMIT) {
        pet.health = clamp(pet.health - DIRT_HEALTH_DECLINE);
    }

    if (pet.protectionTicks > 0) {
        pet.protectionTicks = pet.protectionTicks - 1;
    } else {
        if (pet.hunger <= HUNGER_SICK || pet.dirt >= DIRT_SICK) {
            pet.isSick = true;
        }
    } 

    if (pet.health <= 0) {
        pet.isDead = true;
        clearInterval(gameTimer);
        deathScreen.classList.remove("hidden");
    }

    render();
}

//give name and start gameTimer
startButton.addEventListener("click", startGame);
function startGame() {
    const nameInput = document.getElementById("name-input").value.trim();

    if (nameInput === "") {
        nameError.classList.remove("hidden");
        return
    }   else {
        startScreen.classList.add("hidden");
        nameError.classList.add("hidden");
        gameConsole.classList.remove("hidden");
        resetButton.classList.remove("hidden");
    }
    pet.name = nameInput;
    render();
    
    clearInterval(gameTimer);
    gameTimer = setInterval(tick, TICK_INTERVAL);
}

//Reset whole game back to name input
resetButton.addEventListener("click", restartGame);
function restartGame() {
    const nameInput = document.getElementById("name-input");

    if (confirm("Are you sure you want to restart?")) {
        clearInterval(gameTimer);
        pet = { ...baseState };
        nameInput.value = "";

        startScreen.classList.remove("hidden");
        gameConsole.classList.add("hidden");
        resetButton.classList.add("hidden");
        deathScreen.classList.add("hidden");
    } else {
        return
    }
    render();
}

function drawPet(mood) {
    const sprite = PET_SPRITES[mood];

    petDiv.replaceChildren();

    for (const row of sprite) {
        for (const pixel of row) {
            const pixelDiv = document.createElement("div");
            pixelDiv.classList.add("pixel");
            pixelDiv.style.backgroundColor = PALETTE[pixel];
            petDiv.appendChild(pixelDiv);
        }
    }
}

function getMood() {
    if (pet.isDead === true) {
        return "dead"
    }   else if (pet.hunger <= CRITICAL_LIMIT) {
        return "hungry";
    }   else if (pet.happiness <= CRITICAL_LIMIT) {
        return "sad";
    }   else {
        return "happy";
    }
}

function getLifePhase() {
    if (pet.age <= 4) {
        return "child";
    } else {
        return "adult";
    }
}

//render the bars and make them red at 30 or lower
function render() {
    const finalName = document.getElementById("pet-name");
    finalName.textContent = pet.name;

    hungerBar.style.width = pet.hunger + "%"; 
    hungerText.textContent = pet.hunger + "%";

    happinessBar.style.width = pet.happiness + "%";
    happinessText.textContent = pet.happiness + "%";

    healthBar.style.width = pet.health + "%";
    healthText.textContent = pet.health + "%"

    if (pet.hunger <= CRITICAL_LIMIT) {
        hungerBar.classList.add("critical");
    }   else {
        hungerBar.classList.remove("critical");
    }
    
    if (pet.happiness <= CRITICAL_LIMIT) {
        happinessBar.classList.add("critical");
    }   else {
        happinessBar.classList.remove("critical");
    }

    if (pet.health <= CRITICAL_LIMIT) {
        healthBar.classList.add("critical");
    }   else {
        healthBar.classList.remove("critical");
    }

    if (pet.dirt >= DIRT_LIMIT) {
        petPoop.classList.remove("hidden");
    } else {
        petPoop.classList.add("hidden");
    }

    if (pet.isSick === true) {
        sickIcon.classList.remove("hidden");
    } else {
        sickIcon.classList.add("hidden");
    }

    const mood = getMood();
    drawPet(mood);
    petStatus.textContent = mood;

    const lifePhase = getLifePhase();
    if (lifePhase === "child") {
        petSprite.classList.remove("adult");
        petSprite.classList.add("child");
    } else {
        petSprite.classList.remove("child");
        petSprite.classList.add("adult");
    }
    petAge.textContent = pet.age;
}

render();

//make the bars not go below 0 or above 100
function clamp(value) {
    return Math.max(0, Math.min(100, value));
}

//feed button and play button
feedButton.addEventListener("click", feed);
playButton.addEventListener("click", play);
cleanButton.addEventListener("click", clean);

medicineButton.addEventListener("click", medicine);



function feed() {
    if (pet.isDead === true) {
        return
    }

    pet.hunger = clamp(pet.hunger + FEED_VALUE);
    render();
}

function play() {
    if (pet.isDead === true) {
        return
    }

    pet.happiness = clamp(pet.happiness + PLAY_VALUE);
    render();
}

function clean() {
    if (pet.isDead === true) {
        return
    }
    
    if (pet.dirt >= DIRT_LIMIT) {
        pet.dirt = 0;
    } else {
        return
    }
    render();
}

function medicine() {
    if (pet.isDead === true) {
        return
    }

    if (pet.isSick === false) {
        return
    }


    pet.isSick = false;
    pet.protectionTicks = HEALTH_PROTECTION_COUNT;
    render();
}

