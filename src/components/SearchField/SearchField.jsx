import { useState } from "react";
import styles from "./SearchField.module.css";

// Pass a callback (onSearch) from RestaurantView to SearchField
const SearchField = ({ onSearch }) => {
  // This component renders a search field for filtering dishes
  // Added a UseState hook to manage the input state
  const [inputValue, setInputValue] = useState("");
  // Let SearchField manage the input field and notify 
  // the parent whenever the user types.
  const handleChange = (event) => {
    const value = event.target.value;
    setInputValue(value);
    onSearch(value);
  };

  return (
    <div className={styles.wrapper}>
      <input
        placeholder="Filter dishes..."
        type="text"
        value={inputValue}
        onChange={handleChange}    
      />
    </div>
  );
};

export default SearchField;
