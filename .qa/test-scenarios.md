# 📋 Manual Test Scenarios

This document contains manual test cases to verify the application functionality.

## Prerequisites

- Backend running on `http://localhost:3001`
- Frontend running on `http://localhost:3000`
- 10 seed recipes pre-loaded
- Browser with DevTools open (F12)

---

## 1. Recipe List & Discovery

### Scenario 1.1: Load Recipe List
**Steps:**
1. Open http://localhost:3000 in browser
2. Wait for page to load
3. Scroll through recipes

**Expected:**
- [ ] Page loads within 2 seconds
- [ ] 10+ recipes are visible in grid
- [ ] Recipe count shows "10 recipes"
- [ ] Each recipe card shows: name, difficulty, prep time, cook time, calories, tags
- [ ] Recipes are displayed in grid layout
- [ ] No errors in console

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 1.2: View Recipe Details
**Steps:**
1. Click "View Recipe" button on any recipe card
2. Review all displayed information
3. Scroll through instructions
4. Click back button

**Expected:**
- [ ] Recipe detail page loads
- [ ] Shows complete recipe information
- [ ] Displays: ingredients, instructions, nutrition facts
- [ ] Nutritional data shows: calories, carbs, protein, fat, fiber, sugar
- [ ] Instructions are numbered (1, 2, 3...)
- [ ] Ingredients are properly formatted
- [ ] Back button returns to list
- [ ] No layout issues

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 1.3: Responsive Recipe Cards
**Steps:**
1. Open DevTools (F12)
2. Switch to mobile view (375x667)
3. View recipe cards
4. Switch to tablet view (768x1024)
5. Switch to desktop view (1920x1080)

**Expected:**
- [ ] Cards stack on mobile (single column)
- [ ] Cards show on tablet (2 columns)
- [ ] Cards show on desktop (3-4 columns)
- [ ] Text is readable on all sizes
- [ ] Cards don't overlap on any size
- [ ] No horizontal scrolling needed

**Result:** ✓ PASS / ✗ FAIL

---

## 2. Search Functionality

### Scenario 2.1: Search by Keyword
**Steps:**
1. Click on search input
2. Type "chicken"
3. Wait for results
4. Observe filtered list
5. Clear search field
6. Verify all recipes return

**Expected:**
- [ ] Search input accepts text
- [ ] Results filter in real-time
- [ ] Shows recipes containing "chicken"
- [ ] Recipe count updates to show matches
- [ ] Clear button appears in search
- [ ] Clicking clear shows all recipes again

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 2.2: Filter by Tags
**Steps:**
1. Click "Filters" button
2. See tag list expand
3. Click "low-carb" tag
4. Observe filtered recipes
5. Click "protein" tag
6. Observe combined filter
7. Click "Clear All Filters"

**Expected:**
- [ ] Filters button toggles tag panel
- [ ] Multiple tags can be selected
- [ ] Selected tags highlight in blue
- [ ] Recipes filter by all selected tags
- [ ] Tag count shows selected amount
- [ ] Clear All button clears selections
- [ ] All recipes return when cleared

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 2.3: Combined Search & Filter
**Steps:**
1. Type "salmon" in search
2. Click Filters
3. Select "fish" tag
4. Observe results
5. Clear search
6. Keep filter active
7. Observe all fish recipes

**Expected:**
- [ ] Search and filters work together
- [ ] Only recipes matching both criteria show
- [ ] Clearing search keeps filter
- [ ] Clearing filter keeps search
- [ ] Can clear independently

**Result:** ✓ PASS / ✗ FAIL

---

## 3. Add Recipe

### Scenario 3.1: Add New Recipe
**Steps:**
1. Click "+ Add Recipe" button
2. Enter recipe details:
   - Name: "Test Vegetable Soup"
   - Description: "A delicious vegetable soup"
   - Servings: 4
   - Prep Time: 15
   - Cook Time: 30
   - Difficulty: Easy
   - Add ingredients (3-5)
   - Add instructions (3-5 steps)
   - Add tags: "soup", "vegetable", "quick"
   - Nutrition: Calories: 150, Carbs: 20, Protein: 5, Fat: 3, Fiber: 5, Sugar: 2
3. Check "Diabetes Friendly"
4. Click "Create Recipe"

**Expected:**
- [ ] Form displays all fields
- [ ] Can enter text in name/description
- [ ] Can enter numbers for times/nutrition
- [ ] Can add/remove ingredients and instructions
- [ ] Can select difficulty level
- [ ] Can add/remove tags
- [ ] Submit button creates recipe
- [ ] Returns to list view
- [ ] New recipe appears in list
- [ ] New recipe shows correct data

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 3.2: Form Validation
**Steps:**
1. Click "+ Add Recipe"
2. Click "Create Recipe" without filling form
3. Observe validation

**Expected:**
- [ ] Required fields show error
- [ ] Error messages are clear
- [ ] Cannot submit empty form
- [ ] Validation prevents submission

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 3.3: Cancel Add Recipe
**Steps:**
1. Click "+ Add Recipe"
2. Enter some data
3. Click "Cancel"

**Expected:**
- [ ] Returns to list without saving
- [ ] Data is not persisted
- [ ] List shows original recipes

**Result:** ✓ PASS / ✗ FAIL

---

## 4. Edit Recipe

### Scenario 4.1: Edit Recipe
**Steps:**
1. Click "View Recipe" on any recipe
2. Click "Edit" button
3. Change: name, description, prep time
4. Add new ingredient
5. Click "Update Recipe"

**Expected:**
- [ ] Recipe form pre-fills with current data
- [ ] Can modify all fields
- [ ] Can add new ingredients/instructions
- [ ] Can add/remove tags
- [ ] Submit button updates recipe
- [ ] Returns to detail page
- [ ] Shows updated information

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 4.2: Cancel Edit
**Steps:**
1. Click "View Recipe"
2. Click "Edit"
3. Make changes
4. Click "Cancel"

**Expected:**
- [ ] Returns to detail without saving
- [ ] Original data unchanged
- [ ] Changes are discarded

**Result:** ✓ PASS / ✗ FAIL

---

## 5. Delete Recipe

### Scenario 5.1: Delete Recipe
**Steps:**
1. Click "View Recipe" on any recipe
2. Click "Delete" button
3. Confirm deletion in dialog
4. Observe list

**Expected:**
- [ ] Delete button shows confirmation
- [ ] Confirmation dialog appears
- [ ] Can confirm or cancel
- [ ] Confirmed: recipe is removed
- [ ] Recipe no longer in list
- [ ] Recipe count decreases

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 5.2: Cancel Delete
**Steps:**
1. Click "View Recipe"
2. Click "Delete"
3. Click "Cancel" in confirmation

**Expected:**
- [ ] Recipe is not deleted
- [ ] Remains in list
- [ ] Can view recipe again

**Result:** ✓ PASS / ✗ FAIL

---

## 6. Recipe Count Display

### Scenario 6.1: Recipe Count
**Steps:**
1. Load list page
2. Count displayed recipes
3. Check recipe count number
4. Add recipe and return to list
5. Check updated count

**Expected:**
- [ ] Count displays next to Add Recipe button
- [ ] Count matches number of recipes shown
- [ ] Count updates after add/delete
- [ ] Shows singular "recipe" vs plural "recipes"

**Result:** ✓ PASS / ✗ FAIL

---

## 7. Navigation

### Scenario 7.1: Navigation Flow
**Steps:**
1. Click "View Recipe" from list
2. Click back
3. Click "+ Add Recipe"
4. Click "Cancel"
5. Click "View Recipe" again
6. Click "Edit"
7. Click "Cancel"

**Expected:**
- [ ] Back button returns to previous view
- [ ] Can navigate between views smoothly
- [ ] No broken links
- [ ] Navigation is intuitive
- [ ] No lost data when navigating

**Result:** ✓ PASS / ✗ FAIL

---

## 8. Error Handling

### Scenario 8.1: Backend Offline
**Steps:**
1. Stop backend (Ctrl+C in terminal)
2. Try to interact with app
3. Observe error handling

**Expected:**
- [ ] Error banner displays
- [ ] Error message is clear
- [ ] User can dismiss error
- [ ] App doesn't crash
- [ ] Can retry after reconnection

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 8.2: Invalid Data Handling
**Steps:**
1. Add recipe form
2. Try non-numeric value in "Prep Time"
3. Try entering only spaces
4. Try very long recipe name

**Expected:**
- [ ] Invalid numeric input rejected or converted
- [ ] Empty/whitespace input shows validation error
- [ ] Long text truncates or wraps properly
- [ ] Form validates appropriately
- [ ] User gets clear feedback

**Result:** ✓ PASS / ✗ FAIL

---

## 9. UI/UX

### Scenario 9.1: Button Functionality
**Steps:**
1. Hover over buttons
2. Click each button
3. Check for visual feedback
4. Click disabled buttons (if any)

**Expected:**
- [ ] Buttons have hover effects
- [ ] Buttons show active state when clicked
- [ ] All buttons are clickable
- [ ] Touch targets > 44px (mobile)
- [ ] Clear button purpose from text

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 9.2: Form UX
**Steps:**
1. Click on form fields
2. Tab through fields
3. Submit form
4. Check field focus states

**Expected:**
- [ ] Form fields show focus state
- [ ] Tab order is logical
- [ ] Labels are associated with fields
- [ ] Input types appropriate (text, number, etc.)
- [ ] Placeholder text is helpful

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 9.3: Color & Contrast
**Steps:**
1. Open DevTools
2. Use color picker on text
3. Check contrast against background
4. View all difficulty badges

**Expected:**
- [ ] Text is readable
- [ ] Sufficient color contrast
- [ ] Difficulty colors are distinct:
  - Easy: Green
  - Medium: Orange/Yellow
  - Hard: Red
- [ ] Color not only distinguishing feature

**Result:** ✓ PASS / ✗ FAIL

---

## 10. Performance

### Scenario 10.1: Page Load Speed
**Steps:**
1. Open DevTools (F12)
2. Go to Network tab
3. Reload page (Ctrl+R)
4. Observe load time

**Expected:**
- [ ] Page loads in < 2 seconds
- [ ] DOM content loaded < 1 second
- [ ] All resources load successfully
- [ ] No 404 or failed requests
- [ ] No console errors

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 10.2: Scroll Performance
**Steps:**
1. Open DevTools
2. Go to Performance tab
3. Record
4. Scroll through recipe list rapidly
5. Stop recording
6. Check FPS

**Expected:**
- [ ] Scrolling is smooth
- [ ] No jank or stuttering
- [ ] Maintains 60 FPS
- [ ] Fast paint times
- [ ] No layout thrashing

**Result:** ✓ PASS / ✗ FAIL

---

## 11. Browser Compatibility

### Scenario 11.1: Chrome/Edge
**Steps:**
1. Open in Chrome/Edge
2. Run through basic scenarios (1-5)
3. Check console for errors

**Expected:**
- [ ] App works as expected
- [ ] No console errors
- [ ] All features functional
- [ ] Responsive layout works

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 11.2: Firefox
**Steps:**
1. Open in Firefox
2. Run through basic scenarios (1-5)
3. Check console for errors

**Expected:**
- [ ] App works as expected
- [ ] No console errors
- [ ] All features functional
- [ ] Styling looks correct

**Result:** ✓ PASS / ✗ FAIL

---

### Scenario 11.3: Safari
**Steps:**
1. Open in Safari
2. Run through basic scenarios (1-5)
3. Check console for errors

**Expected:**
- [ ] App works as expected
- [ ] No console errors
- [ ] All features functional
- [ ] No rendering issues

**Result:** ✓ PASS / ✗ FAIL

---

## Test Summary

**Total Scenarios:** 23
**Completed:** ___/23
**Passed:** ___/23
**Failed:** ___/23

**Issues Found:** ___
- Issue 1: [Description]
- Issue 2: [Description]

**Overall Result:** ✓ PASS / ✗ FAIL

**Tester:** ___________________
**Date:** ___________________
**Browser:** ___________________
**OS:** ___________________

---

## Sign-Off

- [ ] All critical features tested
- [ ] No critical issues found
- [ ] All issues documented
- [ ] Ready for release

**Approved By:** ___________________
**Date:** ___________________

