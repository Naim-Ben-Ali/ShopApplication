package com.comptoir.shop.service;

import com.comptoir.shop.dto.OrderDtos.CheckoutRequest;
import com.comptoir.shop.dto.OrderDtos.OrderDto;
import com.comptoir.shop.dto.PageResponse;
import com.comptoir.shop.entity.*;
import com.comptoir.shop.exception.ApiException;
import com.comptoir.shop.repository.CartItemRepository;
import com.comptoir.shop.repository.OrderRepository;
import com.comptoir.shop.repository.ProductRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class OrderService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, CartItemRepository cartItemRepository,
                        ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    /** Transforme le panier en commande : verifie le stock, le decremente et vide le panier. */
    @Transactional
    public OrderDto checkout(User user, CheckoutRequest req) {
        List<CartItem> cart = cartItemRepository.findByUserIdOrderByIdAsc(user.getId());
        if (cart.isEmpty()) {
            throw ApiException.badRequest("Votre panier est vide");
        }
        Order order = new Order();
        order.setUser(user);
        order.setReference(newReference());
        order.setRecipientName(req.recipientName().trim());
        order.setPhone(req.phone().trim());
        order.setShippingAddress(req.shippingAddress().trim());
        order.setCity(req.city().trim());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (CartItem ci : cart) {
            Product p = ci.getProduct();
            if (!p.isActive()) {
                throw ApiException.conflict("Le produit \"" + p.getName() + "\" n'est plus disponible");
            }
            if (ci.getQuantity() > p.getStock()) {
                throw ApiException.conflict("Stock insuffisant pour \"" + p.getName() + "\" : "
                        + p.getStock() + " disponible(s)");
            }
            p.setStock(p.getStock() - ci.getQuantity());
            productRepository.save(p);
            OrderItem item = new OrderItem(p, ci.getQuantity());
            order.addItem(item);
            subtotal = subtotal.add(item.getLineTotal());
        }
        subtotal = PricingPolicy.scale(subtotal);
        BigDecimal shipping = PricingPolicy.shippingFor(subtotal);
        order.setSubtotal(subtotal);
        order.setShippingFee(shipping);
        order.setTotal(PricingPolicy.scale(subtotal.add(shipping)));

        Order saved = orderRepository.save(order);
        cartItemRepository.deleteAllByUserId(user.getId());
        return OrderDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> findMine(User user) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream().map(OrderDto::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto findMineById(User user, Long id) {
        return OrderDto.from(getOwned(user, id));
    }

    /** Un client ne peut annuler que ses commandes encore "en attente". */
    @Transactional
    public OrderDto cancelByCustomer(User user, Long id) {
        Order order = getOwned(user, id);
        if (order.getStatus() != OrderStatus.PENDING) {
            throw ApiException.badRequest("Seule une commande en attente peut être annulée");
        }
        restoreStock(order);
        order.setStatus(OrderStatus.CANCELLED);
        return OrderDto.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderDto> findAll(OrderStatus status, int page, int size) {
        PageRequest pr = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by("createdAt").descending());
        var result = status == null ? orderRepository.findAll(pr) : orderRepository.findByStatus(status, pr);
        return PageResponse.of(result, OrderDto::from);
    }

    @Transactional(readOnly = true)
    public OrderDto findById(Long id) {
        return OrderDto.from(get(id));
    }

    @Transactional
    public OrderDto updateStatus(Long id, OrderStatus next) {
        Order order = get(id);
        if (!order.getStatus().canMoveTo(next)) {
            throw ApiException.badRequest("Transition de statut non autorisée : " + order.getStatus() + " -> " + next);
        }
        if (next == OrderStatus.CANCELLED) {
            restoreStock(order);
        }
        order.setStatus(next);
        return OrderDto.from(orderRepository.save(order));
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            Product p = item.getProduct();
            if (p != null) {
                p.setStock(p.getStock() + item.getQuantity());
                productRepository.save(p);
            }
        }
    }

    private Order get(Long id) {
        return orderRepository.findById(id).orElseThrow(() -> ApiException.notFound("Commande introuvable"));
    }

    private Order getOwned(User user, Long id) {
        Order order = get(id);
        if (!order.getUser().getId().equals(user.getId())) {
            throw ApiException.notFound("Commande introuvable");
        }
        return order;
    }

    private static String newReference() {
        StringBuilder sb = new StringBuilder("CMD-")
                .append(LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)).append('-');
        for (int i = 0; i < 5; i++) sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        return sb.toString();
    }
}
