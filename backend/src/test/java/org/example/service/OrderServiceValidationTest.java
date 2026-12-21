package org.example.service;

import org.example.repository.OrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verifyNoInteractions;

@ExtendWith(MockitoExtension.class)
class OrderServiceValidationTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserService userService;

    @Mock
    private CryptoPricingService cryptoPricingService;

    @Mock
    private CurrencyRateService currencyRateService;

    @InjectMocks
    private OrderService orderService;

    @Test
    void createOrder_WithMissingAmount_RejectsRequest() {
        assertThrows(IllegalArgumentException.class,
                () -> orderService.createOrder("user@example.com", "BTC", null));
        verifyNoInteractions(orderRepository, userService, cryptoPricingService, currencyRateService);
    }

    @Test
    void createOrder_WithNonPositiveAmount_RejectsRequest() {
        assertThrows(IllegalArgumentException.class,
                () -> orderService.createOrder("user@example.com", "BTC", 0.0));
        verifyNoInteractions(orderRepository);
    }

    @Test
    void createOrder_WithUnsupportedCurrency_RejectsRequest() {
        assertThrows(IllegalArgumentException.class,
                () -> orderService.createOrder("user@example.com", "JPY", 10.0));
        verifyNoInteractions(orderRepository);
    }

    @Test
    void createOrder_WithBlankCurrency_RejectsRequest() {
        assertThrows(IllegalArgumentException.class,
                () -> orderService.createOrder("user@example.com", "  ", 10.0));
        verifyNoInteractions(orderRepository);
    }
}
