const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

// فتح / قفل المينيو
function toggleMenu() {
  sidebar.classList.toggle("active");
  overlay.classList.toggle("active");
  document.body.classList.toggle("no-scroll");
  const btn = document.querySelector(".menu-btn");
  btn.classList.toggle("active");
}

// قفل عند الضغط على لينك
document.querySelectorAll(".link").forEach(link => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
    document.body.classList.remove("no-scroll");
  });
});

// قفل بالـ ESC
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    sidebar.classList.remove("active");
    overlay.classList.remove("active");
    document.body.classList.remove("no-scroll");
    
    const cartSidebar = document.getElementById("cartSidebar");
    if (cartSidebar) {
      cartSidebar.classList.remove("active");
    }
  }
});

// تحديد الصفحة الحالية
const currentPage = window.location.pathname.split("/").pop() || "HOME.html";
document.querySelectorAll(".link").forEach(link => {
  const linkPage = link.getAttribute("href");
  if (linkPage === currentPage) {
    link.classList.add("active");
  }
});

// ====================== SHOPPING CART (START EMPTY) ======================
let cart = [];   // Always start with empty cart

// ❌ Removed localStorage loading – cart always starts at 0
// ✅ Optional: Uncomment the lines below if you want persistence again
// let cartStorage = localStorage.getItem('bhw_cart');
// if (cartStorage) {
//   cart = JSON.parse(cartStorage);
//   updateCartCount();
// }

// Update the badge count
function updateCartCount() {
  const cartCount = document.querySelector('.cart-count');
  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
  }
}

// Save cart to localStorage (disabled for now)
function saveCart() {
  // localStorage.setItem('bhw_cart', JSON.stringify(cart)); // Uncomment to re-enable persistence
  updateCartCount();
}

function toggleCart() {
  const cartSidebar = document.getElementById("cartSidebar");
  if (cartSidebar) {
    cartSidebar.classList.toggle("active");
  }
}

function addToCart(name, price) {
  const existingItem = cart.find(item => item.name === name && !item.details);
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      name: name,
      price: parseFloat(price),
      quantity: 1
    });
  }
  saveCart();
  updateCartDisplay();
  showNotification(`${name} added to cart!`);
}

function addCustomItemToCart(customItem) {
  cart.push({
    name: customItem.name,
    price: parseFloat(customItem.price || 0),
    quantity: customItem.quantity || 1,
    details: customItem.details || [],
    nutrients: customItem.nutrients || { calories: 0, protein: 0, carbs: 0, fats: 0 }
  });
  saveCart();
  updateCartDisplay();
  showNotification(`${customItem.name} added to cart!`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartDisplay();
}

function updateQuantity(index, quantity) {
  if (quantity <= 0) {
    removeFromCart(index);
  } else {
    cart[index].quantity = quantity;
    saveCart();
    updateCartDisplay();
  }
}

function updateCartDisplay() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  
  if (!cartItems) return;
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    if (cartTotal) cartTotal.textContent = '0.00 EGP';
    return;
  }
  
  let total = 0;
  cartItems.innerHTML = '';
  
  cart.forEach((item, index) => {
    let itemTotal = (item.price || 0) * item.quantity;
    total += itemTotal;
    
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    let detailsHtml = '';
    if (item.details && item.details.length) {
      detailsHtml = `<div class="cart-item-details"><strong>Ingredients:</strong><ul>${item.details.map(detail => `<li>${detail}</li>`).join('')}</ul></div>`;
    }
    if (item.nutrients) {
      detailsHtml += `<div class="cart-item-nutrients">Calories: ${item.nutrients.calories} | Protein: ${item.nutrients.protein}g | Carbs: ${item.nutrients.carbs}g | Fats: ${item.nutrients.fats}g</div>`;
    }
    cartItem.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${item.price || 0} EGP x ${item.quantity}</div>
      </div>
      ${detailsHtml}
      <button class="cart-item-remove" onclick="removeFromCart(${index})">−</button>
    `;
    cartItems.appendChild(cartItem);
  });
  
  if (cartTotal) cartTotal.textContent = total.toFixed(2) + ' EGP';
}

// Add to Cart button listeners (only on Menu page)
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const card = this.closest('.menu-card');
    const name = card.querySelector('h3').textContent;
    const priceText = card.querySelector('.price').textContent;
    const price = priceText.replace(' EGP', '');
    addToCart(name, price);
  });
});

// ====================== SIGN IN MODAL (unchanged) ======================
document.querySelectorAll('.sign').forEach(btn => {
  btn.addEventListener('click', showLoginModal);
});

function showLoginModal() {
  const modal = document.getElementById('loginModal');
  if (!modal) createLoginModal();
  else modal.classList.add('active');
}

function createLoginModal() {
  const modal = document.createElement('div');
  modal.id = 'loginModal';
  modal.className = 'login-modal';
  modal.innerHTML = `
    <div class="modal-content">
      <button class="modal-close" onclick="closeLoginModal()">✕</button>
      <h2>Better Health Way</h2>
      <p>Sign In or Create Account</p>
      <form id="loginForm">
        <input type="email" placeholder="Email" required>
        <input type="password" placeholder="Password" required>
        <button type="submit" class="login-btn">Sign In</button>
      </form>
      <div class="login-divider">or</div>
      <button class="google-btn">Sign in with Google</button>
      <p class="login-footer">Don't have an account? <a href="#" onclick="showSignupForm()">Create one</a></p>
    </div>
  `;
  document.body.appendChild(modal);
  modal.classList.add('active');
  document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    showNotification('Signed in successfully!');
    closeLoginModal();
  });
}

function closeLoginModal() {
  const modal = document.getElementById('loginModal');
  if (modal) modal.classList.remove('active');
}

function showSignupForm() {
  closeLoginModal();
  alert('Sign up feature coming soon!');
}

// ====================== NOTIFICATION SYSTEM ======================
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  document.body.appendChild(notification);
  setTimeout(() => notification.classList.add('show'), 10);
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

document.addEventListener('click', function(e) {
  const modal = document.getElementById('loginModal');
  if (modal && e.target === modal) closeLoginModal();
});

// ====================== HOME PAGE PERSONALIZATION (unchanged) ======================
let userProfile = {
  bmr: 0, tdee: 0, goal: '', activity: 1.2,
  allergies: [], intolerances: [], dislikes: [], weightChange: 0
};

const menuItems = [
  { name: 'Greek Yogurt Parfait', calories: 280, mealTypes: ['breakfast'] },
  { name: 'Oatmeal with Almonds', calories: 320, mealTypes: ['breakfast'] },
  { name: 'French Toast', calories: 220, mealTypes: ['breakfast'] },
  { name: 'Avocado Toast', calories: 260, mealTypes: ['breakfast'] },

  { name: 'Grilled Chicken Breast', calories: 380, mealTypes: ['lunch', 'dinner'] },
  { name: 'Grilled Salmon', calories: 450, mealTypes: ['lunch', 'dinner'] },
  { name: 'Lean Beef with Vegetables', calories: 420, mealTypes: ['lunch', 'dinner'] },
  { name: 'Baked Cod with Sweet Potato', calories: 340, mealTypes: ['lunch', 'dinner'] },

  { name: 'Caesar Salad with Chicken', calories: 320, mealTypes: ['lunch', 'dinner'] },
  { name: 'Mediterranean Greek Salad', calories: 280, mealTypes: ['lunch', 'dinner'] },
  { name: 'Asian Sesame Chicken Salad', calories: 300, mealTypes: ['lunch', 'dinner'] },
  { name: 'Caprese Salad', calories: 220, mealTypes: ['lunch', 'dinner'] },

  { name: 'Buddha Bowl', calories: 420, mealTypes: ['lunch', 'dinner'] },
  { name: 'Poke Bowl', calories: 380, mealTypes: ['lunch', 'dinner'] },
  { name: 'Mediterranean Bowl', calories: 380, mealTypes: ['lunch', 'dinner'] },
  { name: 'Asian Stir-fry Bowl', calories: 350, mealTypes: ['lunch', 'dinner'] },

  { name: 'Hummus with Veggies', calories: 180, mealTypes: ['snack'] },
  { name: 'Mixed Nuts & Berries', calories: 220, mealTypes: ['snack'] },
  { name: 'Greek Yogurt with Granola', calories: 240, mealTypes: ['snack'] },
  { name: 'Rice Cakes with Almond Butter', calories: 160, mealTypes: ['snack'] }
];

function startBMRCalculation() {
  document.getElementById('bmrForm').style.display = 'block';
  document.querySelector('.bmr-section').style.display = 'none';
}

function skipBMR() {
  document.getElementById('activitySection').style.display = 'block';
  document.querySelector('.bmr-section').style.display = 'none';
}

function showInbodyPrompt() {
  const bmrInput = prompt('Please enter your BMR from your Inbody report:');
  if (bmrInput !== null && bmrInput.trim() !== '') {
    const bmrValue = parseFloat(bmrInput);
    if (!isNaN(bmrValue) && bmrValue > 0) {
      userProfile.bmr = bmrValue;
      document.querySelector('.bmr-section').style.display = 'none';
      document.getElementById('activitySection').style.display = 'block';
      showNotification(`BMR set to ${bmrValue.toFixed(0)} calories per day`);
    } else {
      showNotification('Please enter a valid BMR value');
    }
  }
}

const BMR_API_URL = 'http://127.0.0.1:5000/calculate_bmr';

function showBmrError(message) {
  const bmrResult = document.getElementById('bmrResult');
  if (!bmrResult) return;
  bmrResult.innerHTML = `<p style="color: #c0392b;">${message}</p>`;
  bmrResult.style.display = 'block';
}

const bmrCalculationForm = document.getElementById('bmrCalculationForm');
if (bmrCalculationForm) {
  bmrCalculationForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const genderEl = document.getElementById('gender');
    const weightEl = document.getElementById('weight');
    const heightEl = document.getElementById('height');
    const ageEl = document.getElementById('age');

    if (!genderEl || !weightEl || !heightEl || !ageEl) {
      showBmrError('Form fields are missing.');
      return;
    }

    const gender = genderEl.value;
    const weight = parseFloat(weightEl.value);
    const height = parseFloat(heightEl.value);
    const age = parseInt(ageEl.value, 10);

    if (!gender || Number.isNaN(weight) || Number.isNaN(height) || Number.isNaN(age)) {
      showBmrError('Please enter valid gender, weight, height, and age.');
      return;
    }

    try {
      const response = await fetch(BMR_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ gender, weight, height, age })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const data = await response.json();
      const bmr = data.bmr;
      userProfile.bmr = bmr;

      const bmrResult = document.getElementById('bmrResult');
      if (bmrResult) {
        bmrResult.innerHTML = `<p>Your BMR is ${bmr.toFixed(0)} calories per day.</p>`;
        bmrResult.style.display = 'block';
      }

      const bmrForm = document.getElementById('bmrForm');
      if (bmrForm) bmrForm.style.display = 'none';

      const activitySection = document.getElementById('activitySection');
      if (activitySection) activitySection.style.display = 'block';
    } catch (error) {
      console.error('BMR request failed:', error);
      showBmrError('Unable to calculate BMR. Start the Python backend at http://127.0.0.1:5000 and try again.');
    }
  });
}

function nextToGoal() {
  document.getElementById('activitySection').style.display = 'none';
  document.getElementById('goalSection').style.display = 'block';
}

function nextToWeightChange() {
  document.getElementById('goalSection').style.display = 'none';
  document.getElementById('weightChangeSection').style.display = 'block';
}

function calculateCalories() {
  const activity = parseFloat(document.getElementById('activityLevel').value);
  const goal = document.getElementById('goal').value;
  const weightChange = parseFloat(document.getElementById('weightChange').value);
  
  userProfile.activity = activity;
  userProfile.goal = goal;
  userProfile.weightChange = weightChange;
  
  let tdee = userProfile.bmr * activity;
  let calories;
  
  if (goal === 'maintain') {
    calories = tdee;
  } else if (goal === 'lose') {
    calories = tdee - (weightChange * 7700 / 7); // 7700 calories per kg
  } else if (goal === 'gain') {
    calories = tdee + (weightChange * 7700 / 7);
  }
  
  userProfile.tdee = tdee;
  userProfile.dailyCalories = calories;
  document.getElementById('caloriesDisplay').textContent = `You need ${calories.toFixed(0)} calories per day to ${goal} weight.`;
  document.getElementById('weightChangeSection').style.display = 'none';
  document.getElementById('caloriesResult').style.display = 'block';
}

function nextToAllergies() {
  document.getElementById('caloriesResult').style.display = 'none';
  document.getElementById('allergiesSection').style.display = 'block';
}

function nextToIngredients() {
  // Collect allergies and intolerances
  const allergies = Array.from(document.querySelectorAll('input[name="allergy"]:checked')).map(cb => cb.value);
  const intolerances = Array.from(document.querySelectorAll('input[name="intolerance"]:checked')).map(cb => cb.value);
  userProfile.allergies = allergies;
  userProfile.intolerances = intolerances;
  
  document.getElementById('allergiesSection').style.display = 'none';
  document.getElementById('ingredientsSection').style.display = 'block';
}

function saveProfile() {
  // Collect dislikes
  const dislikes = Array.from(document.querySelectorAll('input[name="dislike"]:checked')).map(cb => cb.value);
  userProfile.dislikes = dislikes;
  
  // Save to localStorage
  localStorage.setItem('userProfile', JSON.stringify(userProfile));
  
  // Generate meal recommendations
  generateMeals();
  
  document.getElementById('ingredientsSection').style.display = 'none';
  document.getElementById('mealRecommendations').style.display = 'block';
}

function getMealBudget() {
  const dailyCalories = userProfile.dailyCalories || userProfile.tdee || 2000;
  return {
    breakfast: Math.round(dailyCalories * 0.22),
    lunch: Math.round(dailyCalories * 0.34),
    dinner: Math.round(dailyCalories * 0.34)
  };
}

function selectMealItem(items, targetCalories) {
  if (!items.length) return null;
  const ranked = items.slice().sort((a, b) => Math.abs(a.calories - targetCalories) - Math.abs(b.calories - targetCalories));
  const topChoices = ranked.slice(0, Math.min(3, ranked.length));
  return topChoices[Math.floor(Math.random() * topChoices.length)];
}

function getOptionsFor(mealType) {
  return menuItems.filter(item => item.mealTypes.includes(mealType) && !isExcluded(item));
}

function generateMeals() {
  const budget = getMealBudget();

  const breakfastItem = selectMealItem(getOptionsFor('breakfast'), budget.breakfast);
  const lunchItem = selectMealItem(getOptionsFor('lunch'), budget.lunch);
  const dinnerItem = selectMealItem(getOptionsFor('dinner'), budget.dinner);

  document.getElementById('breakfastMeal').textContent = breakfastItem?.name || 'Custom Meal';
  document.getElementById('lunchMeal').textContent = lunchItem?.name || 'Custom Meal';
  document.getElementById('dinnerMeal').textContent = dinnerItem?.name || 'Custom Meal';
}

function isExcluded(menuItem) {
  const exclusions = [...userProfile.allergies, ...userProfile.intolerances, ...userProfile.dislikes];
  // Keep recommendation filtering minimal; actual ingredient-level mapping can be added later.
  return false;
}

function refreshMeal(mealType) {
  const budget = getMealBudget();
  const mealItem = selectMealItem(getOptionsFor(mealType), budget[mealType]);
  const targetElement = document.getElementById(`${mealType}Meal`);
  if (mealItem && targetElement) {
    targetElement.textContent = mealItem.name;
  }
}

function orderMeal(mealType) {
  const mealName = document.getElementById(`${mealType}Meal`).textContent;
  addToCart(mealName, '15.00'); // Assume price
  showNotification(`${mealName} added to cart!`);
}