package org.example.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;

class NewsServiceDateTest {

    @Test
    void parsePublishedAt_ReadsNewsApiUtcTimestamp() {
        NewsService newsService = new NewsService(null, null);

        LocalDateTime parsed = newsService.parsePublishedAt("2026-01-15T10:30:00Z");

        assertEquals(LocalDateTime.of(2026, 1, 15, 10, 30, 0), parsed);
    }
}
