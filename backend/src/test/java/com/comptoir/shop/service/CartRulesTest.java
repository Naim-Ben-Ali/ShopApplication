package com.comptoir.shop.service;

import com.comptoir.shop.entity.Product;
import com.comptoir.shop.exception.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CartRulesTest {

    private static Product productWithStock(int stock) {
        Product p = new Product();
        p.setName("Test");
        p.setStock(stock);
        return p;
    }

    @Test
    void quantityOneIsAccepted() {
        assertThatCode(() -> CartService.checkQuantity(productWithStock(5), 1)).doesNotThrowAnyException();
    }

    @Test
    void quantityZeroIsRejected() {
        assertThatThrownBy(() -> CartService.checkQuantity(productWithStock(5), 0))
                .isInstanceOf(ApiException.class).hasMessageContaining("minimale");
    }

    @Test
    void quantityTenIsAcceptedAndElevenRejected() {
        assertThatCode(() -> CartService.checkQuantity(productWithStock(50), 10)).doesNotThrowAnyException();
        assertThatThrownBy(() -> CartService.checkQuantity(productWithStock(50), 11))
                .isInstanceOf(ApiException.class).hasMessageContaining("maximale");
    }

    @Test
    void quantityAboveStockIsRejectedWithConflict() {
        assertThatThrownBy(() -> CartService.checkQuantity(productWithStock(3), 4))
                .isInstanceOf(ApiException.class)
                .satisfies(e -> org.assertj.core.api.Assertions.assertThat(((ApiException) e).getStatus()).isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void outOfStockProductIsRejected() {
        assertThatThrownBy(() -> CartService.checkQuantity(productWithStock(0), 1))
                .isInstanceOf(ApiException.class).hasMessageContaining("rupture");
    }
}
