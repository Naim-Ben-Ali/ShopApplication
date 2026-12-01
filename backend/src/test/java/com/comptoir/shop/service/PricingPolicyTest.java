package com.comptoir.shop.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

class PricingPolicyTest {

    @Test
    void shippingIsChargedJustBelowThreshold() {
        assertThat(PricingPolicy.shippingFor(new BigDecimal("199.999"))).isEqualByComparingTo("7.000");
    }

    @Test
    void shippingIsFreeExactlyAtThreshold() {
        assertThat(PricingPolicy.shippingFor(new BigDecimal("200.000"))).isEqualByComparingTo("0");
    }

    @Test
    void emptyCartHasNoShipping() {
        assertThat(PricingPolicy.shippingFor(BigDecimal.ZERO)).isEqualByComparingTo("0");
    }
}
