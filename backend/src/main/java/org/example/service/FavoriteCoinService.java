package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.entity.FavoriteCoin;
import org.example.repository.FavoriteCoinRepository;
import org.example.security.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FavoriteCoinService {
    private static final int MAX_FAVORITES = 3;

    private final FavoriteCoinRepository favoriteCoinRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    public List<String> getSymbols(String email) {
        User user = userService.findByEmail(email);
        return favoriteCoinRepository.findByUser(user).stream()
                .map(FavoriteCoin::getSymbol)
                .toList();
    }

    @Transactional
    public boolean add(String email, String symbol) {
        User user = userService.findByEmail(email);
        if (favoriteCoinRepository.findByUser(user).size() >= MAX_FAVORITES) {
            return false;
        }
        if (!favoriteCoinRepository.existsByUserAndSymbol(user, symbol)) {
            FavoriteCoin favoriteCoin = new FavoriteCoin();
            favoriteCoin.setUser(user);
            favoriteCoin.setSymbol(symbol);
            favoriteCoinRepository.save(favoriteCoin);
        }
        return true;
    }

    @Transactional
    public void remove(String email, String symbol) {
        User user = userService.findByEmail(email);
        favoriteCoinRepository.deleteByUserAndSymbol(user, symbol);
    }
}
