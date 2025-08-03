import { useNavigate } from "react-router-dom";
import Button from "../Button/Button";
import styles from "./MenuItem.module.css";
import { FaHeart, FaRegHeart } from "react-icons/fa";

const MenuItem = ({ dish, onToggleWishlist, inWishlist }) => {
  const { strMeal: name, strMealThumb: image } = dish;
  const navigate = useNavigate();
  return (
    <div className={styles.menuItem}>
      <h3>{name}</h3>
      <img src={image} alt={name} />
      <div className={styles.menuItemBtnContainer}>
        <Button onClick={() => navigate(`/meals/${dish.idMeal}`)}>
          Details
        </Button>
        <Button onClick={onToggleWishlist} className={styles.wishlistBtn}>
          {inWishlist ? <FaHeart color="red" fill="currentColor" /> : <FaRegHeart />}
        </Button>
      </div>
    </div>
  );
};

export default MenuItem;
