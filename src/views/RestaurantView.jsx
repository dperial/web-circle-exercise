import { useEffect, useState } from "react";
import { useDebouncedCallback } from 'use-debounce';
import MenuItem from "../components/MenuItem/MenuItem.jsx";

import styles from "./RestaurantView.module.css";
import NavBar from "../components/NavBar/NavBar.jsx";
import SearchField from "../components/SearchField/SearchField.jsx";

const RestaurantView = () => {
  const [dishes, setDishes] = useState([]);
  // This is the search query that will be used to filter dishes
  const [searchEl, setSearchEl] = useState("");
  // Wishlist is to manage the user's favorite dishes
  const [wishlist, setWishlist] = useState([]);
  // This is to manage the active tab in the UI
  const [activeTab, setActiveTab] = useState("all"); // "all" or "wishlist"

  // useDebouncedCallback takes a function as a parameter and as the second parameter
  // the number of milliseconds it should wait until it is actually called so a user
  // can type freely and as long as they are typing a letter quicker than 500ms, the function won't fire yet.
  // This is to optimize user experience and communication with the server
  const debouncedEffectHook = useDebouncedCallback(() => {
    // Prevent API call on whislist Tab
    if ( activeTab !== "all" ) {
      return;
    }
    let currentEffect = true;
    // Fetching data from the API
    fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${searchEl}` // Using the searchEl state to filter dishes
    ).then(res => {
      if (!res.ok) {
        return { meals: null };
      }
      return res.json();
    }).then(result => {
      if (!currentEffect) {
        return;
      }
      // The ?? operator turns 'undefined' or 'null' values into a preferred default value on the right side
      // We know that result.meals can be null if there are no results, so in that case, we provide an empty array for safety
      setDishes(result.meals ?? []);
    }).catch(() => {
      if (!currentEffect) {
        return;
      }
      setDishes([]);
    })

    // This cleanup function is to prevent multiple API calls coming back out of sequence and setting the value of our dishes list.
    // Example:
    // 1. First search query is pizza -> Network request takes 5 seconds to fetch data
    // 2. In the meantime, the user types burger instead -> Network request takes 1 second and shows burgers in the list
    // 3. Then, finally, the first data fetch comes back and overwrites the results, so the search box shows 'burger'
    //    but the results show pizzas. This is called "stale data"
    return () => {
      currentEffect = false;
    }
  }, 500);

  // useEffect can take a variable that is a function and does not need to be defined as an anonymous () => {} arrow function
  // This is especially important when using more controlled techniques like debouncing
  useEffect(debouncedEffectHook, [debouncedEffectHook, searchEl]);
  // This effect is to save the wishlist to localStorage whenever it changes
  const toggleWishlist = (dish) => {
    setWishlist((prev) => {
      if (prev.some((item) => item.idMeal === dish.idMeal)) {
        // If the dish is already in the wishlist, remove it
        return prev.filter((item) => item.idMeal !== dish.idMeal);
      } else {
        return [...prev, dish];
      }
    });
  };
  // Filter wishlist locally if searchEl is not Empty
  const filteredWishlist = wishlist.filter((item) =>
    item.strMeal.toLowerCase().includes(searchEl.toLowerCase())
  );
  return (
    <>
      <NavBar>
        <h1>ReDI React Restaurant</h1>

        <SearchField onSearch={setSearchEl}  />
        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            onClick={() => setActiveTab("all")}
            className={activeTab === "all" ? styles.activeTab : ""}
          >
            All Dishes
          </button>
          <button
            onClick={() => setActiveTab("wishlist")}
            className={activeTab === "wishlist" ? styles.activeTab : ""}
          >
            Wishlist ({wishlist.length})
          </button>
        </div>
      </NavBar>

      <div className={styles.restaurantWrapper}>
        <div className={styles.menu}>
            {activeTab === "all" ? (
            dishes.length > 0 ? (
              dishes.map((dish) => (
                <MenuItem
                  dish={dish}
                  key={dish.idMeal}
                  onToggleWishlist={() => toggleWishlist(dish)}
                  inWishlist={wishlist.some((item) => item.idMeal === dish.idMeal)}
                />
              ))
            ) : (
              <p>No dishes found :(</p>
            )
          ) : wishlist.length === 0 ? (
            <p>No menus in your wishlist yet.</p>
          ) : filteredWishlist.length > 0 ? (
            filteredWishlist.map((dish) => (
              <MenuItem
                dish={dish}
                key={dish.idMeal}
                onToggleWishlist={() => toggleWishlist(dish)}
                inWishlist={true}
              />
            ))
          ) : (
            <p>No menus in wishlist match your search.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default RestaurantView;
