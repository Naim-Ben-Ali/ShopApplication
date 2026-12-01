package com.comptoir.shop.service;

import com.comptoir.shop.dto.CartDtos.CartDto;
import com.comptoir.shop.dto.CartDtos.CartItemDto;
import com.comptoir.shop.entity.CartItem;
import com.comptoir.shop.entity.Product;
import com.comptoir.shop.entity.User;
import com.comptoir.shop.exception.ApiException;
import com.comptoir.shop.repository.CartItemRepository;
import com.comptoir.shop.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public CartDto getCart(User user) {
        return toDto(cartItemRepository.findByUserIdOrderByIdAsc(user.getId()));
    }

    @Transactional
    public CartDto addItem(User user, Long productId, int quantity) {
        Product product = productRepository.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> ApiException.notFound("Produit introuvable"));
        CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), productId)
                .orElse(new CartItem(user, product, 0));
        int newQuantity = item.getQuantity() + quantity;
        checkQuantity(product, newQuantity);
        item.setQuantity(newQuantity);
        cartItemRepository.save(item);
        return getCart(user);
    }

    @Transactional
    public CartDto updateItem(User user, Long productId, int quantity) {
        CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), productId)
                .orElseThrow(() -> ApiException.notFound("Article absent du panier"));
        checkQuantity(item.getProduct(), quantity);
        item.setQuantity(quantity);
        cartItemRepository.save(item);
        return getCart(user);
    }

    @Transactional
    public CartDto removeItem(User user, Long productId) {
        CartItem item = cartItemRepository.findByUserIdAndProductId(user.getId(), productId)
                .orElseThrow(() -> ApiException.notFound("Article absent du panier"));
        cartItemRepository.delete(item);
        return getCart(user);
    }

    @Transactional
    public void clear(User user) {
        cartItemRepository.deleteAllByUserId(user.getId());
    }

    static void checkQuantity(Product product, int quantity) {
        if (quantity < 1) {
            throw ApiException.badRequest("La quantité minimale est 1");
        }
        if (quantity > PricingPolicy.MAX_QUANTITY_PER_ITEM) {
            throw ApiException.badRequest("La quantité maximale par article est " + PricingPolicy.MAX_QUANTITY_PER_ITEM);
        }
        if (product.getStock() == 0) {
            throw ApiException.conflict("Ce produit est en rupture de stock");
        }
        if (quantity > product.getStock()) {
            throw ApiException.conflict("Stock insuffisant : seulement " + product.getStock() + " disponible(s)");
        }
    }

    static CartDto toDto(List<CartItem> items) {
        List<CartItemDto> dtos = items.stream().map(i -> {
            Product p = i.getProduct();
            BigDecimal line = PricingPolicy.scale(p.getPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
            return new CartItemDto(p.getId(), p.getSku(), p.getName(), p.getImageUrl(), p.getCategory().getName(),
                    p.getPrice(), i.getQuantity(), line, p.isActive() ? p.getStock() : 0);
        }).toList();
        BigDecimal subtotal = PricingPolicy.scale(dtos.stream().map(CartItemDto::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add));
        BigDecimal shipping = PricingPolicy.shippingFor(subtotal);
        int count = dtos.stream().mapToInt(CartItemDto::quantity).sum();
        return new CartDto(dtos, count, subtotal, shipping, PricingPolicy.scale(subtotal.add(shipping)),
                PricingPolicy.FREE_SHIPPING_THRESHOLD);
    }
}
