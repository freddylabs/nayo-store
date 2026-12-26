"use client";

import { HANDOVER_DAY, ORDER_DAYS } from "@/app/lib/schedule";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { X, Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { mealNeedsExtrasPrompt } from "@/app/lib/meal";
import { COMING_SOON, shopLinks } from "@/app/lib/launch";
import ExploreShop from "./ExploreShop";
import MealExtrasPrompt from "./MealExtrasPrompt";

export default function CartDrawer() {
  const { state, dispatch, totalItems, totalPrice } = useCart();
  const router = useRouter();
  const [askExtras, setAskExtras] = useState(false);

  useEffect(() => {
    if (!state.isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dispatch({ type: "CLOSE_CART" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.isOpen, dispatch]);

  const goToCheckout = () => {
    dispatch({ type: "CLOSE_CART" });
    setAskExtras(false);
    router.push("/checkout");
  };

  const handleCheckout = () => {
    if (state.items.some(mealNeedsExtrasPrompt)) {
      setAskExtras(true);
      return;
    }
    goToCheckout();
  };

  return (
    <>
    <AnimatePresence>
      {state.isOpen && (
        <Fragment key="cart">
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={() => dispatch({ type: "CLOSE_CART" })}
          />

          <motion.aside
            key="drawer"
            data-overlay=""
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: "easeOut" as any }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md flex flex-col bg-[#fbf3e2] border-l border-nayo-gold/30"
          >
            <div className="flex items-center justify-between px-7 py-6 border-b border-nayo-gold/20">
              <div className="flex items-center gap-3">
                <ShoppingCart size={20} className="text-nayo-gold" />
                <h2 className="text-display text-xl font-bold text-nayo-black">
                  Your Cart
                </h2>
                {totalItems > 0 && (
                  <span className="w-6 h-6 rounded-full gold-gradient flex items-center justify-center text-[11px] font-bold text-nayo-black">
                    {totalItems}
                  </span>
                )}
              </div>
              <button
                onClick={() => dispatch({ type: "CLOSE_CART" })}
                autoFocus
                aria-label="Close cart"
                className="w-11 h-11 rounded-full bg-nayo-white border border-nayo-gold/30 flex items-center justify-center text-nayo-black/50 hover:text-nayo-gold hover:border-nayo-gold/50 transition-all duration-300"
              >
                <X size={16} />
              </button>
            </div>

            {COMING_SOON && (
              <p className="px-7 py-3 text-sm leading-relaxed text-nayo-black/75 bg-nayo-gold/20">
                <b className="text-nayo-black">We open soon.</b> Fill your cart now, and it will be here on this device when we do. Once open, order {ORDER_DAYS} for {HANDOVER_DAY} pickup or delivery.
              </p>
            )}

            <div className="flex-1 overflow-y-auto px-7 py-6 space-y-5">
              <AnimatePresence initial={false}>
                {state.items.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center h-64 gap-5 text-center"
                  >
                    <div className="w-20 h-20 rounded-full bg-nayo-white border border-nayo-gold/25 flex items-center justify-center">
                      <ShoppingCart size={30} className="text-nayo-gold/40" />
                    </div>
                    <div>
                      <p className="text-nayo-black/60 font-medium">Your cart is empty</p>
                      <p className="text-nayo-black/40 text-sm mt-1">
                        Add something beautiful.
                      </p>
                    </div>
                    <ExploreShop
                      onNavigate={() => dispatch({ type: "CLOSE_CART" })}
                    />
                  </motion.div>
                ) : (
                  state.items.map((item) => (
                    <motion.div
                      key={item.lineId}
                      layout
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30, height: 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" as any }}
                      className="flex gap-4 rounded-2xl p-4 border border-nayo-gold/20 bg-nayo-white"
                    >
                      <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-[#F3F4F6]">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-nayo-black leading-tight">
                              {item.name}
                            </p>
                            {item.note && (
                              <p className="text-xs text-nayo-black/65 mt-1 leading-snug">
                                {item.note}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() =>
                              dispatch({ type: "REMOVE_ITEM", payload: item.lineId })
                            }
                            aria-label={`Remove ${item.name}`}
                            className="p-2 -m-2 text-nayo-black/50 hover:text-red-600 transition-colors duration-200 flex-shrink-0"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                dispatch({ type: "DECREMENT", payload: item.lineId })
                              }
                              aria-label="Decrease quantity"
                              className="w-9 h-9 rounded-full border border-nayo-gold/35 flex items-center justify-center text-nayo-black/60 hover:border-nayo-gold hover:text-nayo-gold transition-all duration-200"
                            >
                              <Minus size={11} />
                            </button>
                            <span className="text-sm font-bold text-nayo-black w-5 text-center">
                              {item.qty}
                            </span>
                            <button
                              onClick={() =>
                                dispatch({ type: "INCREMENT", payload: item.lineId })
                              }
                              aria-label="Increase quantity"
                              className="w-9 h-9 rounded-full border border-nayo-gold/35 flex items-center justify-center text-nayo-black/60 hover:border-nayo-gold hover:text-nayo-gold transition-all duration-200"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                          <span className="text-base font-bold text-nayo-black tabular-nums">
                            ${(item.price * item.qty).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {state.items.length > 0 && (
              <div className="px-7 py-6 border-t border-nayo-gold/20 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold text-nayo-black">
                    Total
                  </span>
                  <span className="text-2xl font-bold text-nayo-black tabular-nums">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="btn-gold w-full py-4 text-sm tracking-widest uppercase font-bold flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={16} />
                  Proceed to Checkout
                </button>

                <button
                  onClick={() => dispatch({ type: "CLOSE_CART" })}
                  className="btn-outline w-full py-3 text-xs tracking-widest uppercase font-medium"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.aside>
        </Fragment>
      )}
    </AnimatePresence>
      <MealExtrasPrompt
        open={askExtras}
        title="Would you like anything extra with your meals?"
        body="You can still add more meat, plantain, a drink, or other sides before you check out."
        confirmLabel="Yes, take me to extras"
        declineLabel="No thank you, continue to checkout"
        onConfirm={() => {
          setAskExtras(false);
          dispatch({ type: "CLOSE_CART" });
          router.push(shopLinks.food);
        }}
        onDecline={() => {
          dispatch({ type: "DECLINE_MEAL_EXTRAS" });
          goToCheckout();
        }}
      />
    </>
  );
}
