// Selecting Inputs
const heightInput = document.getElementById("height");
const weightInput = document.getElementById("weight");
const ageInput = document.getElementById("age");
const genderInput = document.getElementById("gender");
const activityInput = document.getElementById("activity");
const submit = document.getElementById("submitBtn");

// Selecting Output Containers
const cardContainer = document.getElementById("cards-container");
const mealsDetails = document.getElementById("details");
const ingredientSection = document.getElementById("ingredients");
const stepsSection = document.getElementById("steps");
const equipmentSection = document.getElementById("equipment");
const recipeSection = document.getElementById("recipe-section");

const apiKey = "16c2722c9ee7466a8163ff2180f1bd5c";

// CALCULATE CALORIE
const getCalorie = (event) => {
    event.preventDefault(); // prevent page reload

    let height = heightInput.value;
    let weight = weightInput.value;
    let age = ageInput.value;
    let gender = genderInput.value;
    let physicalActivity = activityInput.value;
    let BMR;

    if (height === "" || height <= 0 || weight === "" || weight <= 0 || age === "" || age <= 0) {
        alert("Please fill all fields with valid values.");
        return;
    }

    if (gender === "female") {
        BMR = 655.1 + 9.563 * weight + 1.85 * height - 4.676 * age;
    } else {
        BMR = 66.47 + 13.75 * weight + 5.003 * height - 6.755 * age;
    }

    if (physicalActivity === "light") BMR *= 1.375;
    if (physicalActivity === "moderate") BMR *= 1.55;
    if (physicalActivity === "active") BMR *= 1.725;

    getMeals(BMR);
};

// FETCH MEALS
const getMeals = async (BMR) => {
    document.getElementById("loader").style.display = "block";

    const url = `https://api.spoonacular.com/mealplanner/generate?timeFrame=day&targetCalories=${BMR}&apiKey=${apiKey}&includeNutrition=true`;

    const res = await fetch(url);
    const data = await res.json();

    generateMealsCard(data);
    document.getElementById("loader").style.display = "none";
};

// DISPLAY MEAL CARDS
const generateMealsCard = (datas) => {
    let cards = "";
    mealsDetails.innerHTML = `
        <h1>Nutrient Details</h1>
        <p>Calories: ${datas.nutrients.calories} | Carbs: ${datas.nutrients.carbohydrates} | Fat: ${datas.nutrients.fat} | Protein: ${datas.nutrients.protein}</p>
    `;

    cardContainer.innerHTML = "";

    datas.meals.map(async (meal) => {
        const url = `https://api.spoonacular.com/recipes/${meal.id}/information?apiKey=${apiKey}&includeNutrition=false`;
        const res = await fetch(url);
        const info = await res.json();

        cards += `
        <div class="card baseBlock" style="width:18rem; margin:15px; text-align:center;">
            <img src="${info.image}" class="card-img-top">
            <h3>${meal.title}</h3>
            <p>Preparation Time: ${meal.readyInMinutes} min</p>
            <button class="btn" onclick="btnRecipe(${meal.id})">Get Recipe</button>
        </div>`;

        cardContainer.innerHTML = cards;
    });
};

// DISPLAY RECIPE DETAILS
const btnRecipe = async (id) => {
    recipeSection.innerHTML = "";
    ingredientSection.innerHTML = "";
    stepsSection.innerHTML = "";
    equipmentSection.innerHTML = "";

    const url = `https://api.spoonacular.com/recipes/${id}/information?apiKey=${apiKey}`;
    const res = await fetch(url);
    const information = await res.json();

    recipeSection.textContent = `${information.title} - Recipe`;

    // Ingredients
    let ingredientsList = information.extendedIngredients.map(i => `<li>${i.original}</li>`).join("");
    ingredientSection.innerHTML = `
        <div class="carddesign card"><h3>INGREDIENTS</h3><ul>${ingredientsList}</ul></div>
    `;

    // Steps
    let stepsList = information.analyzedInstructions[0].steps.map(s => `<li>${s.step}</li>`).join("");
    stepsSection.innerHTML = `
        <div class="carddesign card"><h3>STEPS</h3><ol>${stepsList}</ol></div>
    `;

    // Equipment
    const eqRes = await fetch(`https://api.spoonacular.com/recipes/${id}/equipmentWidget.json?apiKey=${apiKey}`);
    const eqData = await eqRes.json();

    let eqList = eqData.equipment.map(e => `<li>${e.name}</li>`).join("");
    equipmentSection.innerHTML = `
        <div class="carddesign card"><h3>EQUIPMENT</h3><ul>${eqList}</ul></div>
    `;
};

// EVENT LISTENER
submit.addEventListener("click", getCalorie);
