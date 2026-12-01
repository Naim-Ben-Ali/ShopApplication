package com.comptoir.shop.service;

import com.comptoir.shop.entity.OrderStatus;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class OrderStatusTest {

    @Test
    void pendingCanBeConfirmedOrCancelled() {
        assertThat(OrderStatus.PENDING.canMoveTo(OrderStatus.CONFIRMED)).isTrue();
        assertThat(OrderStatus.PENDING.canMoveTo(OrderStatus.CANCELLED)).isTrue();
    }

    @Test
    void pendingCannotJumpToDelivered() {
        assertThat(OrderStatus.PENDING.canMoveTo(OrderStatus.DELIVERED)).isFalse();
    }

    @Test
    void deliveredIsFinal() {
        assertThat(OrderStatus.DELIVERED.allowedNext()).isEmpty();
    }

    @Test
    void slugRemovesAccents() {
        assertThat(CategoryService.slugify("Beauté & Soins")).isEqualTo("beaute-soins");
    }
}
