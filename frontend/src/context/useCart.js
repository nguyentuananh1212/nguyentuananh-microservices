import { useContext } from "react";
import { CartContext } from "./cartContextObject";

export function useCart() {
  return useContext(CartContext);
}
