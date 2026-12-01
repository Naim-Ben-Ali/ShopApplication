package com.comptoir.shop.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Regles de prix partagees par le panier et les commandes (montants en TND, 3 decimales). */
public final class PricingPolicy {

    public static final int MAX_QUANTITY_PER_ITEM = 10;
    public static final BigDecimal SHIPPING_FEE = new BigDecimal("7.000");
    /** Livraison gratuite a partir de ce sous-total (inclus). */
    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("200.000");

    private PricingPolicy() {
    }

    public static BigDecimal shippingFor(BigDecimal subtotal) {
        if (subtotal.signum() == 0 || subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0) {
            return scale(BigDecimal.ZERO);
        }
        return SHIPPING_FEE;
    }

    public static BigDecimal scale(BigDecimal value) {
        return value.setScale(3, RoundingMode.HALF_UP);
    }
}
